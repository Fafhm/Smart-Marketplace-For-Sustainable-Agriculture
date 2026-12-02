// Client-side cart stored in localStorage (MVP, FR-14)
"use client";

export type CartItem = { productId: string; name: string; price: number; unit: string; quantity: number };

const KEY = "smsa_cart";

export function getCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]) {
  localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("cart-changed"));
}

export function addToCart(item: CartItem) {
  const items = getCart();
  const existing = items.find((i) => i.productId === item.productId);
  if (existing) existing.quantity += item.quantity;
  else items.push(item);
  saveCart(items);
}

export function removeFromCart(productId: string) {
  saveCart(getCart().filter((i) => i.productId !== productId));
}

export function clearCart() {
  saveCart([]);
}
