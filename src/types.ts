export type Product = {
  id: string;
  name: string;
  sku: string;
  category: string;
  quantity: number;
  reorderLevel: number;
  unit: string;
  updatedAt: string;
};

export type Movement = {
  id: string;
  productId: string;
  kind: "in" | "out";
  quantity: number;
  date: string;
};