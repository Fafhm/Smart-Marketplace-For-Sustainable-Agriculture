"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getCart, clearCart } from "@/lib/cart";

// Checkout: address + delivery method, then order placement (FR-15..FR-17).
// MVP uses a mocked payment step; see README "Next steps" for Stripe wiring.
export default function CheckoutPage() {
  const router = useRouter();
  const [items, setItems] = useState(getCart());
  const [deliveryMethod, setDeliveryMethod] = useState<"DELIVERY" | "FARM_PICKUP">("DELIVERY");
  const [shippingAddress, setShippingAddress] = useState("");
  const [error, setError] = useState("");
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    fetch("/api/orders").then(async (r) => {
      if (r.status === 401) router.push("/login?next=/checkout");
    });
    setItems(getCart());
  }, [router]);

  const total = items.reduce((s, i) => s + i.price * i.quantity, 0) + (deliveryMethod === "DELIVERY" ? 5 : 0);

  async function placeOrder() {
    setError("");
    setPlacing(true);
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        deliveryMethod,
        shippingAddress: shippingAddress || undefined,
      }),
    });
    setPlacing(false);
    if (res.ok) {
      clearCart();
      router.push("/dashboard/farmer?view=orders");
    } else {
      const d = await res.json().catch(() => ({}));
      setError(d.error ? JSON.stringify(d.error) : "Checkout failed");
    }
  }

  if (items.length === 0) return <p>Your cart is empty. <Link href="/marketplace">Browse products</Link>.</p>;

  return (
    <div>
      <h1>Checkout</h1>
      <p><strong>Order total (incl. shipping): ${total.toFixed(2)}</strong></p>
      <label>
        Delivery method
        <select value={deliveryMethod} onChange={(e) => setDeliveryMethod(e.target.value as never)}>
          <option value="DELIVERY">Delivery ($5)</option>
          <option value="FARM_PICKUP">Farm pickup (free)</option>
        </select>
      </label>
      {deliveryMethod === "DELIVERY" ? (
        <label>
          Shipping address
          <textarea value={shippingAddress} onChange={(e) => setShippingAddress(e.target.value)} />
        </label>
      ) : null}
      <label>
        Payment (MVP: simulated gateway)
        <input placeholder="Card number — simulated, not charged" />
      </label>
      {error ? <p className="error">{error}</p> : null}
      <button className="btn-primary" onClick={placeOrder} disabled={placing}>
        {placing ? "Placing order…" : "Place order"}
      </button>
    </div>
  );
}
