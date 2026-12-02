"use client";

import PageHeading from "@/components/PageHeading";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getCart, removeFromCart, clearCart, CartItem } from "@/lib/cart";

export default function CartPage() {
  const [items, setItems] = useState<CartItem[] | null>(null);

  useEffect(() => {
    const refresh = () => setItems(getCart());
    refresh();
    window.addEventListener("cart-changed", refresh);
    return () => window.removeEventListener("cart-changed", refresh);
  }, []);

  if (!items)
    return (
      <p className="empty-state" role="status">
        Loading cart…
      </p>
    );

  const total = items.reduce((s, i) => s + i.price * i.quantity, 0);

  return (
    <>
      <PageHeading title="Your cart" description="Review what you’ve picked before checking out." />
      {items.length === 0 ? (
        <div className="empty-state">
          <h2>Your cart is empty</h2>
          <Link href="/marketplace" className="btn-primary">
            Browse the marketplace
          </Link>
        </div>
      ) : (
        <div className="shop-layout">
          <ul className="card cart-list">
            {items.map((item) => (
              <li key={item.productId}>
                <div>
                  <Link href={`/products/${item.productId}`}>{item.name}</Link>
                  <p className="muted">
                    {item.quantity} × ${item.price.toFixed(2)} / {item.unit}
                  </p>
                </div>
                <div className="cart-item-total">
                  <strong>${(item.price * item.quantity).toFixed(2)}</strong>
                  <button
                    type="button"
                    className="text-button"
                    aria-label={`Remove ${item.name}`}
                    onClick={() => removeFromCart(item.productId)}
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <aside className="card order-summary">
            <h2>Order summary</h2>
            <p className="summary-line">
              <span>Subtotal</span>
              <strong>${total.toFixed(2)}</strong>
            </p>
            <p className="muted">Delivery or pickup is selected at checkout.</p>
            <Link href="/checkout" className="btn-primary stretch">
              Continue to checkout
            </Link>
            <button type="button" className="text-button" onClick={clearCart}>
              Clear cart
            </button>
          </aside>
        </div>
      )}
    </>
  );
}
