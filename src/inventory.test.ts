import { describe, expect, it } from "vitest";
import { applyStockChange, stockStatus, toCsv } from "./inventory";
import type { Product } from "./types";

const item: Product = {
  id: "p1", name: "Gloves", sku: "GLV-01", category: "Medical",
  quantity: 12, reorderLevel: 5, unit: "boxes", updatedAt: "2026-01-01T00:00:00.000Z"
};

describe("inventory helpers", () => {
  it("identifies low and healthy stock", () => {
    expect(stockStatus(item)).toBe("healthy");
    expect(stockStatus({ ...item, quantity: 5 })).toBe("low");
    expect(stockStatus({ ...item, quantity: 0 })).toBe("out");
  });
  it("receives and issues stock", () => {
    expect(applyStockChange(item, "in", 3).quantity).toBe(15);
    expect(applyStockChange(item, "out", 2).quantity).toBe(10);
  });
  it("rejects invalid or excessive stock issues", () => {
    expect(() => applyStockChange(item, "in", 0)).toThrow();
    expect(() => applyStockChange(item, "out", 13)).toThrow();
  });
  it("exports quoted CSV", () => {
    expect(toCsv([item])).toContain('"Gloves","GLV-01"');
  });
});