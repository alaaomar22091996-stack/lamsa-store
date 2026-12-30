const products = [
  {id:1,easyId:"PUT_PRODUCT_ID_1",name:"سماعة لاسلكية",price:650,old:850,emoji:"🎧",tag:"خصم 24%"},
  {id:2,easyId:"PUT_PRODUCT_ID_2",name:"ساعة ذكية",price:920,old:1150,emoji:"⌚",tag:"خصم 20%"},
  {id:3,easyId:"PUT_PRODUCT_ID_3",name:"حقيبة أنيقة",price:480,old:600,emoji:"👜",tag:"وصل حديثًا"},
  {id:4,easyId:"PUT_PRODUCT_ID_4",name:"إكسسوار مميز",price:250,old:320,emoji:"✨",tag:"خصم 22%"}
];
let cart=[];
const grid=document.getElementById("productGrid");
const money=n=>`${n.toLocaleString("ar-EG")} ج.م`;
function renderProducts(list=products){grid.innerHTML=list.map(p=>`<article class="product-card"><span class="tag">${p.tag}</span><div class="product-visual">${p.emoji}</div><div class="product-info"><h3>${p.name}</h3><span class="price">${money(p.price)}</span><span class="old-price">${money(p.old)}</span><button class="add-btn" data-add="${p.id}">إضافة للسلة</button></div></article>`).join("");}
function renderCart(){document.getElementById("cartCount").textContent=cart.reduce((s,x)=>s+x.qty,0);document.getElementById("cartTotal").textContent=money(cart.reduce((s,x)=>s+x.price*x.qty,0));document.getElementById("cartItems").innerHTML=cart.length?cart.map(x=>`<div class="cart-line"><div><b>${x.name}</b><small> × ${x.qty}</small><div class="muted">${money(x.price*x.qty)}</div></div><button data-remove="${x.id}">حذف</button></div>`).join(""):'<p class="empty">السلة لسه فاضية 🛍️</p>';}
function toast(msg){const t=document.getElementById("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200);}
grid.addEventListener("click",e=>{const id=Number(e.target.dataset.add);if(!id)return;const p=products.find(x=>x.id===id),found=cart.find(x=>x.id===id);found?found.qty++:cart.push({...p,qty:1});renderCart();toast("اتضاف للسلة بنجاح ❤️");});
document.getElementById("cartItems").addEventListener("click",e=>{const id=Number(e.target.dataset.remove);cart=cart.filter(x=>x.id!==id);renderCart();});
const drawer=document.getElementById("cartDrawer"),back=document.getElementById("backdrop");
function openCart(){drawer.classList.add("open");back.classList.add("show")}function closeCart(){drawer.classList.remove("open");back.classList.remove("show")}
document.getElementById("cartOpen").onclick=openCart;document.getElementById("cartClose").onclick=closeCart;back.onclick=closeCart;
const dialog=document.getElementById("checkoutDialog");
document.getElementById("checkoutBtn").onclick=()=>{if(!cart.length){toast("ضيف منتج للسلة الأول");return}closeCart();dialog.showModal();};
document.getElementById("checkoutForm").addEventListener("submit",async e=>{
  if(e.submitter?.value==="cancel")return;
  e.preventDefault();
  const form=e.target,btn=e.submitter||form.querySelector(".primary-btn");
  if(btn.disabled)return;
  btn.disabled=true;
  try{
    const res=await fetch("/api/orders",{method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({...Object.fromEntries(new FormData(form)),items:cart.map(x=>({id:x.easyId,qty:x.qty}))})});
    const data=await res.json();
    if(!res.ok)throw new Error(data.message);
    cart=[];renderCart();form.reset();dialog.close();
    toast(`تم تسجيل طلبك رقم ${data.number}، الإجمالي ${money(data.total)}`);
  }catch(err){
    dialog.close();toast(err instanceof TypeError?"فيه مشكلة في الاتصال، تواصل معنا قبل إعادة الطلب":err.message);
  }finally{btn.disabled=false;}
});
document.getElementById("searchForm").addEventListener("submit",e=>{e.preventDefault();const q=document.getElementById("searchInput").value.trim();renderProducts(products.filter(p=>p.name.includes(q)));document.getElementById("products").scrollIntoView();});
renderProducts();renderCart();
