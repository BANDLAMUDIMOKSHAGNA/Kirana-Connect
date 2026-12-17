from typing import Optional
import uuid

from fastapi import APIRouter, Depends, Header, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session, joinedload

from app.database import get_db, normalize_shop_id
from app.models.cart import Cart, CartItem
from app.models.shop_inventory import ShopInventory
from app.models.user import User
from app.schemas.cart import CartCalculationResponse, CartItemIn, CartValidateRequest
from app.services.billing import calculate_cart
from app.services.catalog_queries import find_shop_by_any_id, get_inventory_item_dict
from app.services.security import get_current_user_optional

router = APIRouter(prefix="/cart", tags=["Cart"])


class PersistentCartItemIn(BaseModel):
    shop_id: str
    product_id: str
    quantity: int = Field(1, gt=0)


class PersistentCartQtyUpdate(BaseModel):
    quantity: int = Field(..., ge=0)


def _get_or_create_cart(db: Session, user: Optional[User], session_key: Optional[str]) -> Cart:
    if user:
        cart = db.query(Cart).options(joinedload(Cart.items)).filter(Cart.user_id == user.id).first()
        if not cart:
            cart = Cart(id=f"cart_{uuid.uuid4().hex[:10]}", user_id=user.id)
            db.add(cart)
            db.flush()
        return cart

    s_key = (session_key or "guest-default").strip()
    cart = db.query(Cart).options(joinedload(Cart.items)).filter(Cart.session_key == s_key).first()
    if not cart:
        cart = Cart(id=f"cart_{uuid.uuid4().hex[:10]}", session_key=s_key)
        db.add(cart)
        db.flush()
    return cart


@router.post("/calculate", response_model=CartCalculationResponse)
def calculate_cart_bill(cart_req: CartValidateRequest, db: Session = Depends(get_db)):
    items_data = [item.model_dump() for item in cart_req.items]
    return calculate_cart(db, cart_req.shop_id, items_data)


@router.post("/add")
def add_product_to_cart(
    cart_item: CartItemIn,
    shop_id: str,
    current_user: Optional[User] = Depends(get_current_user_optional),
    x_cart_session: Optional[str] = Header(default=None),
    db: Session = Depends(get_db),
):
    product = get_inventory_item_dict(db, cart_item.product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found.")
    norm_shop_id = normalize_shop_id(shop_id)
    if normalize_shop_id(product["shop_id"]) != norm_shop_id:
        raise HTTPException(
            status_code=400,
            detail=f"Item belongs to shop '{product['shop_id']}', but cart is for shop '{shop_id}'. Only items from one shop allowed.",
        )
    if not product.get("is_available") or product.get("stock_quantity", 0) < cart_item.quantity:
        raise HTTPException(
            status_code=400,
            detail=f"Requested quantity ({cart_item.quantity}) exceeds available stock ({product.get('stock_quantity', 0)}).",
        )

    # Persist in DB cart if user or session header provided
    if current_user or x_cart_session:
        cart = _get_or_create_cart(db, current_user, x_cart_session)
        if cart.shop_id and normalize_shop_id(cart.shop_id) != norm_shop_id and cart.items:
            raise HTTPException(
                status_code=400,
                detail=f"Cart already contains items from shop '{cart.shop_id}'. Clear cart before switching shops.",
            )
        cart.shop_id = product["shop_id"]
        existing = (
            db.query(CartItem)
            .filter(CartItem.cart_id == cart.id, CartItem.inventory_id == product["id"])
            .first()
        )
        if existing:
            existing.quantity += cart_item.quantity
        else:
            db.add(CartItem(cart_id=cart.id, inventory_id=product["id"], quantity=cart_item.quantity))
        db.commit()

    return {
        "success": True,
        "product_id": product["id"],
        "product_name": product["name"],
        "quantity": cart_item.quantity,
        "price": product["price"],
        "line_total": round(product["price"] * cart_item.quantity, 2),
        "message": f"Added {cart_item.quantity} x {product['name']} to cart.",
    }


@router.get("")
def get_persistent_cart(
    current_user: Optional[User] = Depends(get_current_user_optional),
    x_cart_session: Optional[str] = Header(default="guest-default"),
    db: Session = Depends(get_db),
):
    cart = _get_or_create_cart(db, current_user, x_cart_session)
    db.commit()
    if not cart.shop_id or not cart.items:
        return {
            "shop_id": cart.shop_id,
            "shop_name": None,
            "items": [],
            "item_count": 0,
            "subtotal": 0.0,
            "delivery_fee": 0.0,
            "platform_fee": 0.0,
            "discount": 0.0,
            "total": 0.0,
            "can_checkout": False,
            "warnings": [],
        }
    items_payload = [{"product_id": it.inventory_id, "quantity": it.quantity} for it in cart.items]
    return calculate_cart(db, cart.shop_id, items_payload)


@router.post("/items")
def upsert_persistent_cart_item(
    payload: PersistentCartItemIn,
    current_user: Optional[User] = Depends(get_current_user_optional),
    x_cart_session: Optional[str] = Header(default="guest-default"),
    db: Session = Depends(get_db),
):
    shop = find_shop_by_any_id(db, payload.shop_id)
    if not shop:
        raise HTTPException(status_code=404, detail="Shop not found.")
    inv = db.query(ShopInventory).filter(ShopInventory.id == payload.product_id).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Product inventory item not found.")
    if normalize_shop_id(inv.shop_id) != normalize_shop_id(shop.id):
        raise HTTPException(status_code=400, detail="Item does not belong to selected shop.")
    if not inv.is_available or inv.stock_quantity < payload.quantity:
        raise HTTPException(status_code=400, detail=f"Insufficient stock. Available: {inv.stock_quantity}.")

    cart = _get_or_create_cart(db, current_user, x_cart_session)
    if cart.shop_id and normalize_shop_id(cart.shop_id) != normalize_shop_id(shop.id) and cart.items:
        raise HTTPException(status_code=400, detail="Single-shop cart rule: clear existing cart to switch stores.")

    cart.shop_id = shop.id
    existing = db.query(CartItem).filter(CartItem.cart_id == cart.id, CartItem.inventory_id == inv.id).first()
    if existing:
        existing.quantity += payload.quantity
    else:
        db.add(CartItem(cart_id=cart.id, inventory_id=inv.id, quantity=payload.quantity))
    db.commit()

    return get_persistent_cart(current_user=current_user, x_cart_session=x_cart_session, db=db)


@router.put("/items/{inventory_id}")
def update_persistent_cart_item(
    inventory_id: str,
    payload: PersistentCartQtyUpdate,
    current_user: Optional[User] = Depends(get_current_user_optional),
    x_cart_session: Optional[str] = Header(default="guest-default"),
    db: Session = Depends(get_db),
):
    cart = _get_or_create_cart(db, current_user, x_cart_session)
    item = db.query(CartItem).filter(CartItem.cart_id == cart.id, CartItem.inventory_id == inventory_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Cart item not found.")

    if payload.quantity <= 0:
        db.delete(item)
    else:
        inv = db.query(ShopInventory).filter(ShopInventory.id == inventory_id).first()
        if not inv or inv.stock_quantity < payload.quantity:
            raise HTTPException(status_code=400, detail="Requested quantity exceeds available stock.")
        item.quantity = payload.quantity

    db.flush()
    remaining = db.query(CartItem).filter(CartItem.cart_id == cart.id).count()
    if remaining == 0:
        cart.shop_id = None
    db.commit()
    return get_persistent_cart(current_user=current_user, x_cart_session=x_cart_session, db=db)


@router.delete("/items/{inventory_id}")
def remove_persistent_cart_item(
    inventory_id: str,
    current_user: Optional[User] = Depends(get_current_user_optional),
    x_cart_session: Optional[str] = Header(default="guest-default"),
    db: Session = Depends(get_db),
):
    cart = _get_or_create_cart(db, current_user, x_cart_session)
    item = db.query(CartItem).filter(CartItem.cart_id == cart.id, CartItem.inventory_id == inventory_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Cart item not found.")
    db.delete(item)
    db.flush()
    remaining = db.query(CartItem).filter(CartItem.cart_id == cart.id).count()
    if remaining == 0:
        cart.shop_id = None
    db.commit()
    return {"success": True, "message": "Item removed from cart."}


@router.delete("")
def clear_persistent_cart(
    current_user: Optional[User] = Depends(get_current_user_optional),
    x_cart_session: Optional[str] = Header(default="guest-default"),
    db: Session = Depends(get_db),
):
    cart = _get_or_create_cart(db, current_user, x_cart_session)
    db.query(CartItem).filter(CartItem.cart_id == cart.id).delete()
    cart.shop_id = None
    db.commit()
    return {"success": True, "message": "Cart cleared."}
