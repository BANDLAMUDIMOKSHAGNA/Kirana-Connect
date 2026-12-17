from typing import List, Optional
import uuid

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from app.database import get_db, normalize_shop_id
from app.models.master_product import MasterProduct
from app.models.order import Order, OrderItem
from app.models.product_variant import ProductVariant
from app.models.shop_inventory import ShopInventory
from app.models.user import User
from app.schemas.order import OrderCreate, OrderResponse, OrderStatusUpdate
from app.services.catalog_queries import find_shop_by_any_id, serialize_order
from app.services.security import (
    get_current_user,
    get_current_user_optional,
    require_admin,
    require_shopkeeper_or_admin,
    verify_shop_ownership,
)

router = APIRouter(prefix="/orders", tags=["Orders"])


@router.post("", response_model=OrderResponse)
def place_order(
    order_in: OrderCreate,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db),
):
    """
    Transactional order creation:
    - Validates shop & items against live PostgreSQL inventory
    - Never trusts frontend unit prices
    - Prevents negative stock via atomic validation + deduction
    - Snapshots product name, unit, and unit price in order_items
    """
    shop = find_shop_by_any_id(db, order_in.shop_id)
    if not shop:
        raise HTTPException(status_code=404, detail="Referenced Kirana shop not found.")

    if not order_in.items:
        raise HTTPException(status_code=400, detail="Cannot place an empty order.")

    is_pg = db.bind is not None and db.bind.dialect.name == "postgresql"
    subtotal = 0.0
    snapshot_items = []

    try:
        for it in order_in.items:
            q = (
                db.query(ShopInventory)
                .options(
                    joinedload(ShopInventory.master_product),
                    joinedload(ShopInventory.variant),
                )
                .filter(ShopInventory.id == it.product_id)
            )
            if is_pg:
                q = q.with_for_update()

            inv = q.first()
            if not inv:
                raise HTTPException(status_code=400, detail=f"Product {it.product_id} no longer exists.")

            if normalize_shop_id(inv.shop_id) != normalize_shop_id(shop.id):
                raise HTTPException(
                    status_code=400,
                    detail=f"Cross-store ordering detected. All items must belong to {shop.name}.",
                )

            if not inv.is_available or inv.stock_quantity < it.quantity:
                pname = inv.master_product.name if inv.master_product else it.product_id
                raise HTTPException(
                    status_code=400,
                    detail=f"Insufficient stock for {pname}. Available: {inv.stock_quantity}.",
                )

            # Never trust frontend price — always use authoritative database price
            unit_price = float(inv.price)
            line_subtotal = round(unit_price * it.quantity, 2)
            subtotal += line_subtotal

            # Deduct stock atomically and update availability if zero
            inv.stock_quantity = inv.stock_quantity - it.quantity
            if inv.stock_quantity <= 0:
                inv.stock_quantity = 0
                inv.is_available = False

            mp_name = inv.master_product.name if inv.master_product else (it.product_name or "Grocery Item")
            unit_str = inv.variant.unit if inv.variant else (it.unit or "piece")

            snapshot_items.append({
                "product_id": inv.id,
                "master_product_id": inv.master_product_id,
                "variant_id": inv.variant_id,
                "product_name": mp_name,
                "quantity": it.quantity,
                "unit": unit_str,
                "unit_price": unit_price,
                "subtotal": line_subtotal,
            })

        subtotal = round(subtotal, 2)
        delivery_fee = 0.0 if subtotal >= 500 else 25.0
        platform_fee = 5.0
        discount = 0.0
        total = round(subtotal + delivery_fee + platform_fee - discount, 2)

        order_num = db.query(Order).count() + 1001
        order_id = f"ORD-{order_num}-{uuid.uuid4().hex[:4].upper()}"

        customer_id = current_user.id if current_user else None
        if not customer_id:
            matched_cust = db.query(User).filter(User.phone == order_in.customer_phone.strip()).first()
            if matched_cust:
                customer_id = matched_cust.id

        order = Order(
            id=order_id,
            shop_id=shop.id,
            shop_name=shop.name,
            customer_id=customer_id,
            customer_name=order_in.customer_name,
            customer_phone=order_in.customer_phone,
            delivery_address=order_in.delivery_address,
            town=order_in.town,
            subtotal=subtotal,
            delivery_fee=delivery_fee,
            platform_fee=platform_fee,
            discount=discount,
            total=total,
            payment_method=order_in.payment_method,
            payment_status="Pending",
            status="Order Placed",
            rider_name="Pending Assignment",
            rider_phone="",
            notes=order_in.special_instructions,
        )
        db.add(order)
        db.flush()

        for snap in snapshot_items:
            db.add(OrderItem(order_id=order.id, **snap))

        db.commit()
    except HTTPException:
        db.rollback()
        raise
    except Exception as exc:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to create order transactionally: {str(exc)}")

    created = db.query(Order).options(joinedload(Order.items)).filter(Order.id == order.id).first()
    return serialize_order(created)


@router.get("", response_model=List[OrderResponse])
def get_all_orders(
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    orders = db.query(Order).options(joinedload(Order.items)).order_by(Order.created_at.desc()).all()
    return [serialize_order(o) for o in orders]


@router.get("/my", response_model=List[OrderResponse])
def get_my_orders(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Returns only the authenticated customer's own orders."""
    orders = (
        db.query(Order)
        .options(joinedload(Order.items))
        .filter(
            or_(
                Order.customer_id == current_user.id,
                Order.customer_phone == current_user.phone,
            )
        )
        .order_by(Order.created_at.desc())
        .all()
    )
    return [serialize_order(o) for o in orders]


@router.get("/shop/{shop_id}", response_model=List[OrderResponse])
def get_orders_for_shop(
    shop_id: str,
    current_user: User = Depends(require_shopkeeper_or_admin),
    db: Session = Depends(get_db),
):
    shop = find_shop_by_any_id(db, shop_id)
    target_id = shop.id if shop else normalize_shop_id(shop_id)
    verify_shop_ownership(current_user, target_id)

    orders = (
        db.query(Order)
        .options(joinedload(Order.items))
        .filter(Order.shop_id == target_id)
        .order_by(Order.created_at.desc())
        .all()
    )
    return [serialize_order(o) for o in orders]


@router.get("/{order_id}", response_model=OrderResponse)
def get_order_by_id(
    order_id: str,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db),
):
    order = db.query(Order).options(joinedload(Order.items)).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found.")

    # Enforce strict ownership when authenticated
    if current_user is not None:
        if current_user.role == "customer":
            if order.customer_id != current_user.id and order.customer_phone != current_user.phone:
                raise HTTPException(status_code=403, detail="Access denied: You cannot view another customer's order.")
        elif current_user.role == "shopkeeper":
            verify_shop_ownership(current_user, order.shop_id)

    return serialize_order(order)


@router.patch("/{order_id}/status", response_model=OrderResponse)
def update_order_status(
    order_id: str,
    status_update: OrderStatusUpdate,
    current_user: User = Depends(require_shopkeeper_or_admin),
    db: Session = Depends(get_db),
):
    order = db.query(Order).options(joinedload(Order.items)).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found.")
    verify_shop_ownership(current_user, order.shop_id)

    order.status = status_update.status
    if status_update.note:
        order.status_note = status_update.note
    if status_update.status == "Out for Delivery" and (not order.rider_name or order.rider_name == "Pending Assignment"):
        order.rider_name = "Naveen Kumar"
        order.rider_phone = "+91 99881 22334"

    db.commit()
    db.refresh(order)
    return serialize_order(order)
