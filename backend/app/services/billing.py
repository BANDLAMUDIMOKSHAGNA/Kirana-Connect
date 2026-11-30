"""
Billing and cart calculation service.
Ensures single-shop constraint, checks stock, computes line items, taxes, fees.
"""
from typing import List, Tuple
from app.database import db
from app.schemas.cart import CartItemDetail, CartCalculationResponse

def calculate_cart(shop_id: str, items: List[dict]) -> CartCalculationResponse:
    shop = db.get_shop(shop_id)
    shop_name = shop["name"] if shop else "Kirana Store"
    
    detailed_items: List[CartItemDetail] = []
    subtotal = 0.0
    warnings: List[str] = []
    can_checkout = True
    
    if not shop:
        warnings.append(f"Store '{shop_id}' was not found.")
        can_checkout = False
        return CartCalculationResponse(
            shop_id=shop_id,
            shop_name=shop_name,
            items=[],
            item_count=0,
            subtotal=0.0,
            delivery_fee=0.0,
            platform_fee=0.0,
            discount=0.0,
            total=0.0,
            can_checkout=False,
            warnings=warnings
        )

    for item in items:
        p_id = item.get("product_id")
        qty = int(item.get("quantity", 1))
        product = db.get_product(p_id)
        
        if not product:
            warnings.append(f"Product ID {p_id} not found in catalog.")
            can_checkout = False
            continue
            
        if product["shop_id"] != shop_id:
            warnings.append(f"Product '{product['name']}' does not belong to {shop_name}. Only single-store carts are allowed.")
            can_checkout = False
            continue
            
        stock_available = product.get("stock_quantity", 0)
        is_in_stock = product.get("is_available", True) and stock_available >= qty
        
        if not is_in_stock:
            can_checkout = False
            if stock_available == 0:
                warnings.append(f"'{product['name']}' is currently out of stock.")
            else:
                warnings.append(f"'{product['name']}' only has {stock_available} {product['unit']} available (requested {qty}).")

        item_total = round(product["price"] * qty, 2)
        subtotal += item_total
        
        detailed_items.append(CartItemDetail(
            product_id=product["id"],
            product_name=product["name"],
            unit=product["unit"],
            price=product["price"],
            quantity=qty,
            item_total=item_total,
            stock_available=stock_available,
            is_in_stock=is_in_stock
        ))

    subtotal = round(subtotal, 2)
    # Free delivery above Rs 500, else Rs 25
    delivery_fee = 0.0 if subtotal >= 500 or subtotal == 0 else 25.0
    platform_fee = 5.0 if subtotal > 0 else 0.0
    discount = 0.0
    total = round(subtotal + delivery_fee + platform_fee - discount, 2)
    
    if len(detailed_items) == 0:
        can_checkout = False

    return CartCalculationResponse(
        shop_id=shop_id,
        shop_name=shop_name,
        items=detailed_items,
        item_count=sum(i.quantity for i in detailed_items),
        subtotal=subtotal,
        delivery_fee=delivery_fee,
        platform_fee=platform_fee,
        discount=discount,
        total=total,
        can_checkout=can_checkout,
        warnings=warnings
    )
