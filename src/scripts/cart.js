// Carrito del navegador (localStorage). Solo muestra precios: el server
// (api/_catalog.js) recalcula todo al pagar, el cliente nunca fija montos.
// Línea de producto: { id, qty }   ·   Línea de kit: { kit: { mate, bombilla, yerba }, qty }

const KEY = 'jm_cart_v1';
const KIT_CATS = ['mate', 'bombilla', 'yerba'];
const MAX_QTY = 20;

let DATA;
export function data() {
  return (DATA ??= JSON.parse(document.getElementById('jm-data').textContent));
}
export const productById = (id) => data().products.find((p) => p.id === id);
export const fmt = (n) => '$ ' + Number(n || 0).toLocaleString('es-AR');
export const waLink = (text) => `https://wa.me/${data().wa}?text=${encodeURIComponent(text)}`;
// Misma fórmula que el server (api/_catalog.js → kitPrice).
export const kitPrice = (sum, pct) => Math.round(sum * (1 - pct / 100));

export function read() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
function write(lines) {
  try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch {}
  document.dispatchEvent(new CustomEvent('cart:change'));
}
const keyOf = (l) => (l.kit ? 'kit:' + KIT_CATS.map((c) => l.kit[c]).join('|') : 'p:' + l.id);

export function add(line) {
  const lines = read();
  const found = lines.find((l) => keyOf(l) === keyOf(line));
  if (found) found.qty = Math.min(MAX_QTY, found.qty + (line.qty || 1));
  else lines.push({ ...line, qty: Math.min(MAX_QTY, line.qty || 1) });
  write(lines);
}
export function setQty(i, qty) {
  const lines = read();
  if (!lines[i]) return;
  lines[i].qty = Math.max(1, Math.min(MAX_QTY, qty));
  write(lines);
}
export function remove(i) {
  const lines = read();
  lines.splice(i, 1);
  write(lines);
}
export const clear = () => write([]);
export const count = () => read().reduce((s, l) => s + (l.qty || 0), 0);

// Línea → datos para mostrar. null si algún producto ya no existe en el catálogo.
export function describe(line) {
  if (line.kit) {
    const parts = KIT_CATS.map((c) => productById(line.kit[c]));
    if (parts.some((p) => !p)) return null;
    const pct = data().kitDiscount;
    const sum = parts.reduce((s, p) => s + p.price, 0);
    return {
      title: 'Kit armado',
      subtitle: parts.map((p) => p.name).join(' + ') + (pct ? ` · ${pct}% off` : ''),
      image: parts[0].image,
      unit: kitPrice(sum, pct),
    };
  }
  const p = productById(line.id);
  return p ? { title: p.name, subtitle: '', image: p.image, unit: p.price, href: `/producto/${p.id}` } : null;
}

// Aviso flotante con acción opcional.
let toastTimer;
export function toast(msg, action) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.replaceChildren(document.createTextNode(msg));
  if (action) {
    const a = document.createElement('a');
    a.href = action.href;
    a.textContent = action.label;
    el.append(a);
  }
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.hidden = true), 4000);
}
