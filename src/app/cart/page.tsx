"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getCart, removeFromCart, clearCart, CartItem } from "@/lib/cart";

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    const refresh = () => setItems(getCart());
    refresh();
    window.addEventListener("cart-changed", refresh);
    return () => window.removeEventListener("cart-changed", refresh);
  }, []);

  const total = items.reduce((s, i) => s + i.price * i.quantity, 0);

  return (
    <div>
      <h1>Your Cart</h1>
      {items.length === 0 ? (
        <p>Your cart is empty. <Link href="/marketplace">Browse the marketplace</Link>.</p>
      ) : (
        <>
          <table>
            <thead><tr><th>Product</th><th>Qty</th><th>Price</th><th>Subtotal</th><th /></tr></thead>
            <tbody>
              {items.map((i) => (
                <tr key={i.productId}>
                  <td>{i.name}</td>
                  <td>{i.quantity} {i.unit}</td>
                  <td>${i.price}</td>
                  <td>${(i.price * i.quantity).toFixed(2)}</td>
                  <td>
                    <button onClick={() => { removeFromCart(i.productId); setItems(getCart()); }}>Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p style={{ marginTop: 16 }}><strong>Total: ${total.toFixed(2)}</strong></p>
          <div style={{ display: "flex", gap: 12 }}>
            <Link href="/checkout" className="btn-primary">Checkout</Link>
            <button onClick={() => { clearCart(); setItems([]); }}>Clear cart</button>
          </div>
        </>
      )}
    </div>
  );
}
