from fastapi import APIRouter, HTTPException
from app.schemas.cart import CartValidateRequest, CartCalculationResponse, CartItemIn
from app.services.billing import calculate_cart
from app.database import db

router = APIRouter(prefix="/cart", tags=["Cart"])

@router.post("/calculate", response_model=CartCalculationResponse)
def calculate_cart_bill(cart_req: CartValidateRequest):
    items_data = [item.model_dump() for item in cart_req.items]
    return calculate_cart(cart_req.shop_id, items_data)

@router.post("/add")
def add_product_to_cart(cart_item: CartItemIn, shop_id: str):
    product = db.get_product(cart_item.product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found.")
    if product["shop_id"] != shop_id:
        raise HTTPException(
            status_code=400,
            detail=f"Item belongs to shop '{product['shop_id']}', but cart is for shop '{shop_id}'. Only items from one shop allowed."
        )
    if not product.get("is_available") or product.get("stock_quantity", 0) < cart_item.quantity:
        raise HTTPException(
            status_code=400,
            detail=f"Requested quantity ({cart_item.quantity}) exceeds available stock ({product.get('stock_quantity', 0)})."
        )
    return {
        "success": True,
        "product_id": product["id"],
        "product_name": product["name"],
        "quantity": cart_item.quantity,
        "price": product["price"],
        "line_total": round(product["price"] * cart_item.quantity, 2),
        "message": f"Added {cart_item.quantity} x {product['name']} to cart."
    }
