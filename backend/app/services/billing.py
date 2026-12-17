"""
Billing and cart calculation service backed by PostgreSQL (SQLAlchemy).
Ensures single-shop constraint, checks live stock, computes line items and fees.
"""
from typing import List
from sqlalchemy.orm import Session

from app.database.connection import normalize_shop_id
from app.schemas.cart import CartItemDetail, CartCalculationResponse
from app.services.catalog_queries import find_shop_by_any_id, get_inventory_item_dict


def calculate_cart(db: Session, shop_id: str, items: List[dict]) -> CartCalculationResponse:
    norm_shop_id = normalize_shop_id(shop_id)
    shop = find_shop_by_any_id(db, shop_id)
    shop_name = shop.name if shop else "Kirana Store"

    detailed_items: List[CartItemDetail] = []
    subtotal = 0.0
    warnings: List[str] = []
    can_checkout = True

    if not shop:
        warnings.append(f"Store '{shop_id}' was not found.")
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
            warnings=warnings,
        )

    for item in items:
        p_id = item.get("product_id")
        qty = int(item.get("quantity", 1))
        product = get_inventory_item_dict(db, p_id) if p_id else None

        if not product:
            warnings.append(f"Product ID {p_id} not found in catalog.")
            can_checkout = False
            continue

        if normalize_shop_id(product["shop_id"]) != norm_shop_id:
            warnings.append(
                f"Product '{product['name']}' does not belong to {shop_name}. Only single-store carts are allowed."
            )
            can_checkout = False
            continue

        stock_available = product.get("stock_quantity", 0)
        is_in_stock = product.get("is_available", False) and stock_available >= qty

        if not is_in_stock:
            can_checkout = False
            if stock_available == 0:
                warnings.append(f"'{product['name']}' is currently out of stock.")
            else:
                warnings.append(
                    f"'{product['name']}' only has {stock_available} {product['unit']} available (requested {qty})."
                )

        item_total = round(product["price"] * qty, 2)
        subtotal += item_total

        detailed_items.append(
            CartItemDetail(
                product_id=product["id"],
                product_name=product["name"],
                unit=product["unit"],
                price=product["price"],
                quantity=qty,
                item_total=item_total,
                stock_available=stock_available,
                is_in_stock=is_in_stock,
            )
        )

    subtotal = round(subtotal, 2)
    delivery_fee = 0.0 if subtotal >= 500 or subtotal == 0 else 25.0
    platform_fee = 5.0 if subtotal > 0 else 0.0
    discount = 0.0
    total = round(subtotal + delivery_fee + platform_fee - discount, 2)

    if len(detailed_items) == 0:
        can_checkout = False

    return CartCalculationResponse(
        shop_id=shop.id,
        shop_name=shop_name,
        items=detailed_items,
        item_count=sum(i.quantity for i in detailed_items),
        subtotal=subtotal,
        delivery_fee=delivery_fee,
        platform_fee=platform_fee,
        discount=discount,
        total=total,
        can_checkout=can_checkout,
        warnings=warnings,
    )
