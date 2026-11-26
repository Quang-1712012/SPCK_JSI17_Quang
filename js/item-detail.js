import { items } from "../Data/items.js";

const id = new URLSearchParams(location.search).get("id");
const item = items.find(entry => entry.name === id);
const root = document.querySelector("#itemDetail");

if (!item) {
  root.innerHTML = `<div class="empty-results"><h1>Item not found</h1><a href="items.html">← Back to Items</a></div>`;
} else {
  const title = item.displayName;
  const image = `../assets/minecraft-assets/1.21.11/items/${item.name}.png`;
  document.title = `${title} | MineOS`;
  root.innerHTML = `
    <div style="font-size:13px;color:#aab2b8;margin-bottom:22px"><a href="../index.html">Home</a>　›　<a href="items.html">Items</a>　›　<strong>${title}</strong></div>
    <section class="database-panel" style="padding:24px">
      <div style="display:grid;grid-template-columns:110px minmax(0,1fr);gap:24px;align-items:start">
        <div style="width:110px;height:110px;display:grid;place-items:center;background:#111416;border:2px solid #303438"><img src="${image}" alt="${title}" onerror="this.onerror=null;this.src=this.src.replace('/items/','/blocks/')" style="width:64px;height:64px;object-fit:contain;image-rendering:pixelated"></div>
        <div><h1 style="font-size:clamp(30px,5vw,48px);margin:0 0 10px">${title}</h1><span class="database-tab active" style="display:inline-block;cursor:default">ITEM</span><p style="color:#b9c1c8;line-height:1.7;margin-top:18px">${title} is an item in Minecraft. Detailed description and gameplay information will be added after source verification.</p></div>
      </div>
      <h2 style="margin:30px 0 12px;font-size:16px;color:#c6cdd2">PROPERTIES</h2>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));border:2px solid #303438;background:#111416">
        <div style="padding:14px;border-right:1px solid #303438"><small style="color:#9da7ae">JAVA ID</small><div style="font-weight:700;margin-top:6px">minecraft:${item.name}</div></div>
        <div style="padding:14px;border-right:1px solid #303438"><small style="color:#9da7ae">NUMERIC ID</small><div style="font-weight:700;margin-top:6px">${item.id}</div></div>
        <div style="padding:14px"><small style="color:#9da7ae">STACK SIZE</small><div style="font-weight:700;margin-top:6px">${item.stackSize}</div></div>
      </div>
      <p style="color:#879198;font-size:12px;margin:18px 0 0">Raw properties from PrismarineJS minecraft-data · Java ${item ? "1.21.11" : ""}</p>
    </section>
    <p style="margin-top:20px"><a href="items.html">← Back to all items</a></p>`;
}
