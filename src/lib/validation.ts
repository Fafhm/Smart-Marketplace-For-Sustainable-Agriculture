import { z } from "zod";

export const SUSTAINABILITY_TAGS = [
  "organic",
  "pesticide-free",
  "carbon-smart",
  "water-efficient",
  "fair-trade",
] as const;

export const PRODUCT_CATEGORIES = [
  "vegetables",
  "fruits",
  "grains",
  "seeds",
  "eco-inputs",
  "packaged",
] as const;

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(1),
  role: z.enum(["BUYER", "FARMER"]),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const productSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  category: z.enum(PRODUCT_CATEGORIES),
  price: z.number().positive(),
  unit: z.string().min(1),
  stockQty: z.number().int().nonnegative(),
  harvestDate: z.string().datetime().optional().nullable(),
  sustainabilityTags: z.array(z.enum(SUSTAINABILITY_TAGS)).default([]),
});

export const orderSchema = z.object({
  items: z
    .array(z.object({ productId: z.string(), quantity: z.number().int().positive() }))
    .min(1),
  deliveryMethod: z.enum(["DELIVERY", "FARM_PICKUP"]),
  shippingAddress: z.string().optional(),
});

// Simple static impact estimate per order (FR-23). Replace with a real
// methodology later.
export function estimateCo2SavedKg(items: { category: string; quantity: number; unit: string }[]) {
  const CO2_PER_KG_LOCAL_PRODUCE = 0.5;
  return Number(
    items
      .reduce((sum, i) => sum + (i.unit === "kg" ? i.quantity : i.quantity * 0.5) * CO2_PER_KG_LOCAL_PRODUCE, 0)
      .toFixed(2)
  );
}
