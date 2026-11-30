from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
from app.schemas.order import OrderCreate, OrderResponse, OrderStatusUpdate
from app.database import db

router = APIRouter(prefix="/orders", tags=["Orders"])

@router.post("", response_model=OrderResponse)
def place_order(order_in: OrderCreate):
    shop = db.get_shop(order_in.shop_id)
    if not shop:
        raise HTTPException(status_code=404, detail="Referenced Kirana shop not found.")
        
    if not order_in.items:
        raise HTTPException(status_code=400, detail="Cannot place an empty order.")
        
    subtotal = 0.0
    verified_items = []
    
    # Strictly verify each item against database price and stock
    for it in order_in.items:
        product = db.get_product(it.product_id)
        if not product:
            raise HTTPException(status_code=400, detail=f"Product {it.product_id} no longer exists.")
        if product["shop_id"] != order_in.shop_id:
            raise HTTPException(
                status_code=400,
                detail=f"Cross-store ordering detected. All items must belong to {shop['name']}."
            )
        if product["stock_quantity"] < it.quantity:
            raise HTTPException(
                status_code=400,
                detail=f"Insufficient stock for {product['name']}. Available: {product['stock_quantity']}."
            )
            
        unit_price = product["price"]
        line_total = round(unit_price * it.quantity, 2)
        subtotal += line_total
        verified_items.append({
            "product_id": product["id"],
            "product_name": product["name"],
            "quantity": it.quantity,
            "unit_price": unit_price,
            "unit": product["unit"]
        })

    subtotal = round(subtotal, 2)
    delivery_fee = 0.0 if subtotal >= 500 else 25.0
    platform_fee = 5.0
    discount = 0.0
    total = round(subtotal + delivery_fee + platform_fee - discount, 2)
    
    order_dict = {
        "shop_id": shop["id"],
        "shop_name": shop["name"],
        "customer_name": order_in.customer_name,
        "customer_phone": order_in.customer_phone,
        "delivery_address": order_in.delivery_address,
        "town": order_in.town,
        "items": verified_items,
        "subtotal": subtotal,
        "delivery_fee": delivery_fee,
        "platform_fee": platform_fee,
        "discount": discount,
        "total": total,
        "payment_method": order_in.payment_method
    }
    
    created = db.create_order(order_dict)
    return created

@router.get("", response_model=List[OrderResponse])
def get_all_orders():
    return db.get_all_orders()

@router.get("/{order_id}", response_model=OrderResponse)
def get_order_by_id(order_id: str):
    order = db.get_order(order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found.")
    return order

@router.patch("/{order_id}/status", response_model=OrderResponse)
def update_order_status(order_id: str, status_update: OrderStatusUpdate):
    updated = db.update_order_status(order_id, status_update.status, note=status_update.note)
    if not updated:
        raise HTTPException(status_code=404, detail="Order not found.")
    return updated

@router.get("/shop/{shop_id}", response_model=List[OrderResponse])
def get_orders_for_shop(shop_id: str):
    return db.get_orders_by_shop(shop_id)
