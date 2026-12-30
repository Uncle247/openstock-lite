import { useMemo, useState } from "react";
import { Activity, ArrowDownToLine, ArrowUpFromLine, Boxes, Download, Plus, Search, Trash2, X } from "lucide-react";
import type { Product } from "./types";
import { stockStatus, toCsv } from "./inventory";

const seed: Product[] = [
  { id: "1", name: "Examination Gloves", sku: "MED-001", category: "Medical supplies", quantity: 48, reorderLevel: 15, unit: "boxes", updatedAt: new Date().toISOString() },
  { id: "2", name: "Hand Sanitizer", sku: "HYG-014", category: "Hygiene", quantity: 9, reorderLevel: 12, unit: "bottles", updatedAt: new Date().toISOString() },
  { id: "3", name: "Thermal Paper Roll", sku: "OFF-008", category: "Office", quantity: 0, reorderLevel: 5, unit: "rolls", updatedAt: new Date().toISOString() },
  { id: "4", name: "Face Masks", sku: "MED-006", category: "Medical supplies", quantity: 120, reorderLevel: 30, unit: "packs", updatedAt: new Date().toISOString() }
];
const storageKey = "openstock-lite-products-v1";

function readProducts(): Product[] {
  try { const value = localStorage.getItem(storageKey); return value ? JSON.parse(value) as Product[] : seed; }
  catch { return seed; }
}

export default function App() {
  const [products, setProducts] = useState<Product[]>(readProducts);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState({ name: "", sku: "", category: "", quantity: "0", reorderLevel: "5", unit: "units" });
  const [movement, setMovement] = useState<{ product: Product; kind: "in" | "out" } | null>(null);
  const [amount, setAmount] = useState("1");
  const [error, setError] = useState("");

  function save(next: Product[]) { setProducts(next); localStorage.setItem(storageKey, JSON.stringify(next)); }
  const filtered = useMemo(() => products.filter(p => {
    const matches = [p.name, p.sku, p.category].some(v => v.toLowerCase().includes(query.toLowerCase()));
    return matches && (filter === "all" || stockStatus(p) === filter);
  }), [products, query, filter]);
  const low = products.filter(p => stockStatus(p) === "low").length;
  const out = products.filter(p => stockStatus(p) === "out").length;
  const totalUnits = products.reduce((sum, p) => sum + p.quantity, 0);

  function openAdd() {
    setEditing(null); setForm({ name: "", sku: "", category: "", quantity: "0", reorderLevel: "5", unit: "units" }); setError(""); setShowForm(true);
  }
  function openEdit(p: Product) {
    setEditing(p); setForm({ name: p.name, sku: p.sku, category: p.category, quantity: String(p.quantity), reorderLevel: String(p.reorderLevel), unit: p.unit }); setError(""); setShowForm(true);
  }
  function submitProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.sku.trim()) { setError("Product name and SKU are required."); return; }
    const quantity = Number(form.quantity), reorderLevel = Number(form.reorderLevel);
    if (!Number.isInteger(quantity) || quantity < 0 || !Number.isInteger(reorderLevel) || reorderLevel < 0) { setError("Quantities must be zero or a positive whole number."); return; }
    const nextProduct: Product = { id: editing?.id ?? crypto.randomUUID(), name: form.name.trim(), sku: form.sku.trim(), category: form.category.trim() || "Uncategorised", quantity, reorderLevel, unit: form.unit.trim() || "units", updatedAt: new Date().toISOString() };
    save(editing ? products.map(p => p.id === editing.id ? nextProduct : p) : [nextProduct, ...products]);
    setShowForm(false);
  }
  function exportCsv() {
    const blob = new Blob([toCsv(filtered)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "openstock-inventory.csv"; a.click(); URL.revokeObjectURL(url);
  }
  function applyMovement(e: React.FormEvent) {
    e.preventDefault(); if (!movement) return;
    const n = Number(amount);
    if (!Number.isInteger(n) || n <= 0) { setError("Enter a positive whole number."); return; }
    if (movement.kind === "out" && n > movement.product.quantity) { setError("There is not enough stock available."); return; }
    save(products.map(p => p.id === movement.product.id ? { ...p, quantity: p.quantity + (movement.kind === "in" ? n : -n), updatedAt: new Date().toISOString() } : p));
    setMovement(null); setError("");
  }

  return <main className="shell">
    <header className="topbar"><a className="brand" href="#"><span className="brand-mark"><Boxes size={21}/></span><span>openstock<span className="brand-lite"> lite</span></span></a><span className="local-tag"><span/> Local workspace</span></header>
    <section className="hero"><div><p className="eyebrow">INVENTORY OVERVIEW</p><h1>Know what you have.<br/><em>Stay ready for what’s next.</em></h1><p className="intro">A clear, simple view of your stock, built for the day-to-day work of small businesses.</p></div><button className="primary" onClick={openAdd}><Plus size={17}/> Add product</button></section>
    <section className="stats">
      <article className="stat"><div className="stat-icon"><Boxes size={18}/></div><p>Products</p><strong>{products.length}</strong><small>Items in your catalogue</small></article>
      <article className="stat"><div className="stat-icon"><Activity size={18}/></div><p>Total units</p><strong>{totalUnits.toLocaleString()}</strong><small>Across all products</small></article>
      <article className="stat warning"><div className="stat-icon"><ArrowDownToLine size={18}/></div><p>Low stock</p><strong>{low}</strong><small>At or below reorder level</small></article>
      <article className="stat danger"><div className="stat-icon"><X size={18}/></div><p>Out of stock</p><strong>{out}</strong><small>Items needing attention</small></article>
    </section>
    <section className="inventory-panel">
      <div className="panel-heading"><div><p className="eyebrow">YOUR CATALOGUE</p><h2>Inventory</h2></div><button className="secondary" onClick={exportCsv}><Download size={16}/> Export CSV</button></div>
      <div className="toolbar"><label className="search"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search name, SKU or category"/></label><select value={filter} onChange={e => setFilter(e.target.value)} aria-label="Filter stock"><option value="all">All stock</option><option value="healthy">Healthy</option><option value="low">Low stock</option><option value="out">Out of stock</option></select></div>
      <div className="table-wrap"><table><thead><tr><th>PRODUCT</th><th>SKU</th><th>CATEGORY</th><th>QUANTITY</th><th>STATUS</th><th className="right">ACTIONS</th></tr></thead><tbody>
        {filtered.map(p => { const status = stockStatus(p); return <tr key={p.id}><td><strong>{p.name}</strong><small>Reorder at {p.reorderLevel} {p.unit}</small></td><td className="sku">{p.sku}</td><td>{p.category}</td><td><strong>{p.quantity}</strong> <span className="muted">{p.unit}</span></td><td><span className={`status ${status}`}><i/>{status === "healthy" ? "Healthy" : status === "low" ? "Low stock" : "Out of stock"}</span></td><td className="right actions"><button title="Stock in" onClick={() => { setMovement({ product: p, kind: "in" }); setAmount("1"); setError(""); }}><ArrowDownToLine size={16}/></button><button title="Stock out" onClick={() => { setMovement({ product: p, kind: "out" }); setAmount("1"); setError(""); }}><ArrowUpFromLine size={16}/></button><button title="Edit" onClick={() => openEdit(p)}>Edit</button><button title="Delete" onClick={() => { if (confirm(`Delete ${p.name}?`)) save(products.filter(x => x.id !== p.id)); }}><Trash2 size={16}/></button></td></tr>; })}
        {filtered.length === 0 && <tr><td colSpan={6} className="empty">No products match your search.</td></tr>}
      </tbody></table></div>
      <p className="table-foot">Showing {filtered.length} of {products.length} products <span>Changes are saved in this browser.</span></p>
    </section>
    <footer><span>OPENSTOCK LITE</span><span>Simple stock control, open to everyone.</span><a href="https://github.com/Uncle247/openstock-lite">View source on GitHub ↗</a></footer>
    {showForm && <div className="overlay" onMouseDown={e => { if (e.target === e.currentTarget) setShowForm(false); }}><form className="modal" onSubmit={submitProduct}><div className="modal-head"><div><p className="eyebrow">CATALOGUE</p><h2>{editing ? "Edit product" : "Add a product"}</h2></div><button type="button" className="close" onClick={() => setShowForm(false)}><X/></button></div><label>Product name<input value={form.name} onChange={e => setForm({...form, name:e.target.value})} placeholder="e.g. Examination gloves"/></label><div className="form-grid"><label>SKU<input value={form.sku} onChange={e => setForm({...form, sku:e.target.value})} placeholder="MED-001"/></label><label>Category<input value={form.category} onChange={e => setForm({...form, category:e.target.value})} placeholder="Medical supplies"/></label><label>Quantity<input type="number" min="0" step="1" value={form.quantity} onChange={e => setForm({...form, quantity:e.target.value})}/></label><label>Reorder level<input type="number" min="0" step="1" value={form.reorderLevel} onChange={e => setForm({...form, reorderLevel:e.target.value})}/></label><label>Unit<input value={form.unit} onChange={e => setForm({...form, unit:e.target.value})}/></label></div>{error && <p className="error">{error}</p>}<button className="primary full" type="submit">{editing ? "Save changes" : "Add product"}</button></form></div>}
    {movement && <div className="overlay" onMouseDown={e => { if (e.target === e.currentTarget) setMovement(null); }}><form className="modal compact" onSubmit={applyMovement}><div className="modal-head"><div><p className="eyebrow">STOCK MOVEMENT</p><h2>{movement.kind === "in" ? "Receive stock" : "Issue stock"}</h2></div><button type="button" className="close" onClick={() => setMovement(null)}><X/></button></div><p className="movement-product">{movement.product.name} <span>Available: {movement.product.quantity} {movement.product.unit}</span></p><label>Quantity<input autoFocus type="number" min="1" step="1" value={amount} onChange={e => setAmount(e.target.value)}/></label>{error && <p className="error">{error}</p>}<button className="primary full" type="submit">Confirm {movement.kind === "in" ? "received" : "issued"} stock</button></form></div>}
  </main>;
}