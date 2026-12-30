import express from "express";
import { fileURLToPath } from "node:url";

const API = "https://api.easy-orders.net/api/v1/external-apps/orders";
const KEY = process.env.EASY_ORDERS_API_KEY;
if (!KEY) throw new Error("EASY_ORDERS_API_KEY is missing in .env");

const app = express();
app.use(express.static(fileURLToPath(new URL("../public", import.meta.url))));
app.use(express.json({ limit: "16kb" }));
app.get("/health", (req, res) => res.json({ ok: true }));

// حد بسيط: 5 طلبات في الدقيقة لكل عميل
const hits = new Map();
setInterval(() => hits.clear(), 60_000).unref();

const text = (v, max = 300) => (typeof v === "string" ? v.trim().slice(0, max) : "");

app.post("/api/orders", async (req, res) => {
  const n = (hits.get(req.ip) || 0) + 1;
  hits.set(req.ip, n);
  if (n > 5) return res.status(429).json({ message: "استني دقيقة وجربي تاني" });

  const b = req.body || {};
  const items = Array.isArray(b.items) ? b.items.slice(0, 100) : [];
  const products = items
    .filter(i => i && typeof i.id === "string" && Number.isInteger(i.qty) && i.qty > 0 && i.qty <= 50)
    .map(i => ({ product_id: i.id, quantity: i.qty })); // السعر بييجي من متجرك مش من المتصفح
  const order = {
    full_name: text(b.name, 100), phone: text(b.phone, 20),
    government: text(b.governorate, 60), address: text(b.address),
    country: "Egypt", payment_method: "cod", products
  };
  if (!order.full_name || !order.phone || !order.address || !products.length || products.length !== items.length)
    return res.status(400).json({ message: "راجعي البيانات ومنتجات السلة" });

  try {
    const r = await fetch(API, {
      method: "POST",
      headers: { "Api-Key": KEY, "Content-Type": "application/json" },
      body: JSON.stringify(order),
      signal: AbortSignal.timeout(15_000)
    });
    if (r.status === 201) {
      const data = await r.json();
      return res.status(201).json({ number: data.order_number, total: data.total_cost });
    }
    console.error("Easy Orders", r.status, await r.text());
    res.status(502).json({ message: "الطلب ما اتسجلش، تواصل معنا" });
  } catch (e) {
    console.error(e);
    res.status(502).json({ message: "مش متأكدين إن الطلب وصل، تواصل معنا قبل ما تعيده" });
  }
});

app.listen(process.env.PORT || 3000, () => console.log("http://localhost:" + (process.env.PORT || 3000)));
