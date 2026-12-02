"use client";

import PageHeading from "@/components/PageHeading";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getCart, clearCart } from "@/lib/cart";

// Checkout: address + delivery method, then order placement (FR-15..FR-17).
// MVP uses a mocked payment step; see README "Next steps" for Stripe wiring.
export default function CheckoutPage() {
  const router = useRouter();
  const [items, setItems] = useState<ReturnType<typeof getCart> | null>(null);
  const [deliveryMethod, setDeliveryMethod] = useState<"DELIVERY" | "FARM_PICKUP">("DELIVERY");
  const [shippingAddress, setShippingAddress] = useState("");
  const [error, setError] = useState("");
  const [placing, setPlacing] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/orders", { signal: controller.signal })
      .then((response) => {
        if (response.status === 401) router.replace("/login?next=/checkout");
      })
      .catch(() => {
        if (!controller.signal.aborted) setError("Could not connect to checkout. Please try again.");
      });
    setItems(getCart());
    return () => controller.abort();
  }, [router]);

  const subtotal = items?.reduce((sum, item) => sum + item.price * item.quantity, 0) ?? 0;
  const deliveryFee = deliveryMethod === "DELIVERY" ? 5 : 0;

  async function placeOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!items?.length || placing) return;
    setError("");
    setPlacing(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map(({ productId, quantity }) => ({ productId, quantity })),
          deliveryMethod,
          shippingAddress: deliveryMethod === "DELIVERY" ? shippingAddress.trim() : undefined,
        }),
      });

      if (response.status === 401) {
        router.replace("/login?next=/checkout");
      } else if (response.ok) {
        setOrderPlaced(true);
        clearCart();
      } else {
        const data = await response.json().catch(() => ({}));
        setError(typeof data.error === "string" ? data.error : "Review your delivery details and try again.");
      }
    } catch {
      setError("Could not place your order. Please try again.");
    } finally {
      setPlacing(false);
    }
  }

  if (orderPlaced)
    return (
      <div className="empty-state">
        <PageHeading title="Order placed" description="Your order has been submitted to the farm." />
        <Link href="/marketplace" className="btn-primary">
          Back to marketplace
        </Link>
      </div>
    );

  if (!items)
    return (
      <p className="empty-state" role="status">
        Loading checkout…
      </p>
    );

  return (
    <>
      <PageHeading title="Checkout" description="Choose how you’d like to receive your order." />
      {items.length === 0 ? (
        <div className="empty-state">
          <h2>Your cart is empty</h2>
          <Link href="/marketplace" className="btn-primary">
            Browse the marketplace
          </Link>
        </div>
      ) : (
        <div className="shop-layout">
          <form id="checkout-form" className="card" onSubmit={placeOrder}>
            <h2>Delivery details</h2>
            <label>
              Delivery method
              <select
                value={deliveryMethod}
                onChange={(event) =>
                  setDeliveryMethod(event.target.value === "FARM_PICKUP" ? "FARM_PICKUP" : "DELIVERY")
                }
              >
                <option value="DELIVERY">Delivery ($5)</option>
                <option value="FARM_PICKUP">Farm pickup (free)</option>
              </select>
            </label>
            {deliveryMethod === "DELIVERY" && (
              <label>
                Shipping address
                <textarea
                  autoComplete="street-address"
                  required
                  value={shippingAddress}
                  onChange={(event) => setShippingAddress(event.target.value)}
                />
              </label>
            )}
            <p className="info-note">Payment is simulated. No card details are needed.</p>
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
          </form>
          <aside className="card order-summary">
            <h2>Order summary</h2>
            <p className="summary-line">
              <span>Subtotal</span>
              <strong>${subtotal.toFixed(2)}</strong>
            </p>
            <p className="summary-line">
              <span>{deliveryMethod === "DELIVERY" ? "Delivery" : "Farm pickup"}</span>
              <strong>${deliveryFee.toFixed(2)}</strong>
            </p>
            <p className="summary-line order-total">
              <span>Total</span>
              <strong>${(subtotal + deliveryFee).toFixed(2)}</strong>
            </p>
            <button className="btn-primary stretch" type="submit" form="checkout-form" disabled={placing}>
              {placing ? "Placing order…" : "Place order"}
            </button>
          </aside>
        </div>
      )}
    </>
  );
}
