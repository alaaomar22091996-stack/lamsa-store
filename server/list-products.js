// يطبع منتجات متجرك عشان تنسخي الـ id بتاع كل منتج
const res = await fetch("https://api.easy-orders.net/api/v1/external-apps/products", {
  headers: { "Api-Key": process.env.EASY_ORDERS_API_KEY }
});
console.log(res.status, JSON.stringify(await res.json().catch(() => null), null, 2));
