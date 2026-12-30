import type { Product } from "./types";

export function stockStatus(product: Product): "out" | "low" | "healthy" {
  if (product.quantity <= 0) return "out";
  if (product.quantity <= product.reorderLevel) return "low";
  return "healthy";
}

export function applyStockChange(product: Product, kind: "in" | "out", amount: number): Product {
  if (!Number.isInteger(amount) || amount <= 0) {
    throw new Error("Quantity must be a positive whole number.");
  }
  if (kind === "out" && amount > product.quantity) {
    throw new Error("Cannot issue more stock than is available.");
  }
  return {
    ...product,
    quantity: product.quantity + (kind === "in" ? amount : -amount),
    updatedAt: new Date().toISOString()
  };
}

export function toCsv(products: Product[]): string {
  const cells = [["Name", "SKU", "Category", "Quantity", "Unit", "Reorder level"]];
  for (const p of products) cells.push([p.name, p.sku, p.category, String(p.quantity), p.unit, String(p.reorderLevel)]);
  return cells.map(row => row.map(value => `"${value.replaceAll('"', '""')}"`).join(",")).join("\n");
}