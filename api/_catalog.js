// =====================================================================
//  Lista de precios AUTORITATIVA (server-side).
//  SECURITY: los montos que se cobran salen de ACÁ, nunca del cliente.
//  Fuente única: data/*.json (editables desde /admin). require() hace que
//  Vercel incluya los JSON en el bundle; cambian solo vía redeploy.
// =====================================================================

const productsData = require('../data/products.json');
const shippingData = require('../data/shipping.json');
const kitData = require('../data/kit.json');

const KIT_CATS = ['mate', 'bombilla', 'yerba'];
const MAX_LINES = 20;
const MAX_QTY = 20;

const PRODUCTS = Object.fromEntries(
  (productsData.products || []).map((p) => [
    p.id,
    { name: p.name, price: Number(p.price) || 0, category: p.category, inKit: p.inKit !== false },
  ]),
);
const SHIPPING = Object.fromEntries(
  (shippingData.zones || []).map((z) => [
    z.id,
    { label: z.label, cost: Number(z.cost) || 0, aConfirmar: !!z.aConfirmar },
  ]),
);
const KIT_DISCOUNT = Math.min(100, Math.max(0, Number(kitData.discount) || 0));

// Misma fórmula que el navegador (src/scripts/cart.js → kitPrice).
const kitPrice = (sum, pct = KIT_DISCOUNT) => Math.round(sum * (1 - pct / 100));
const qtyOf = (l) => Math.max(1, Math.min(MAX_QTY, parseInt(l && l.qty, 10) || 1));

function product(id) {
  const p = PRODUCTS[id];
  if (!p) throw new Error('producto desconocido: ' + id);
  if (p.price <= 0) throw new Error('producto sin precio: ' + id);
  return p;
}

// Una línea del carrito → item de Mercado Pago.
//   { id, qty }                              producto suelto
//   { kit: { mate, bombilla, yerba }, qty }  kit armado (con descuento de data/kit.json)
function lineItem(l) {
  const quantity = qtyOf(l);
  if (l && l.kit) {
    const parts = KIT_CATS.map((cat) => {
      const p = product(l.kit[cat]);
      if (p.category !== cat || !p.inKit) throw new Error('kit inválido: ' + cat);
      return p;
    });
    const sum = parts.reduce((s, p) => s + p.price, 0);
    return {
      id: 'kit',
      title: 'Kit: ' + parts.map((p) => p.name).join(' + ') + (KIT_DISCOUNT ? ` (${KIT_DISCOUNT}% off)` : ''),
      quantity,
      unit_price: kitPrice(sum),
      currency_id: 'ARS',
    };
  }
  const p = product(l && l.id);
  return { id: l.id, title: p.name, quantity, unit_price: p.price, currency_id: 'ARS' };
}

function buildItems(lineas) {
  if (!Array.isArray(lineas) || lineas.length === 0) throw new Error('carrito vacío');
  if (lineas.length > MAX_LINES) throw new Error('demasiados productos en el carrito');
  return lineas.map(lineItem);
}

// Línea de envío para la zona (null si es gratis o "a confirmar").
function shippingItem(zona) {
  const z = SHIPPING[zona];
  if (!z) throw new Error('zona de envío desconocida');
  if (z.aConfirmar || z.cost <= 0) return null;
  return { id: 'envio-' + zona, title: 'Envío — ' + z.label, quantity: 1, unit_price: z.cost, currency_id: 'ARS' };
}

module.exports = { PRODUCTS, SHIPPING, KIT_DISCOUNT, kitPrice, buildItems, shippingItem };
