// Datos de la tienda: data/*.json es la fuente única (editable desde /admin).
// Se leen en build; el panel commitea → Vercel rebuildea.
import productsData from '../../data/products.json';
import shippingData from '../../data/shipping.json';
import kitData from '../../data/kit.json';
import faqData from '../../data/faq.json';

// ponytail: placeholder — reemplazar por el WhatsApp real del primo (país+área+nro, sin + ni 15)
export const WHATSAPP = '5492610000000';
export const INSTAGRAM = 'jmates_mdz';

export const CATEGORIES = [
  { id: 'mate', label: 'Mates', singular: 'Mate', blurb: 'Calabazas forradas en cuero, estilo uruguayo.' },
  { id: 'bombilla', label: 'Bombillas', singular: 'Bombilla', blurb: 'Alpaca y acero, rectas o pico de loro.' },
  { id: 'yerba', label: 'Yerbas', singular: 'Yerba', blurb: 'Con palo, suaves o despaladas.' },
  { id: 'combo', label: 'Combos', singular: 'Combo', blurb: 'Kits armados, listos para regalar.' },
];
export const KIT_CATS = ['mate', 'bombilla', 'yerba'];

export const products = productsData.products;
export const shipping = shippingData;
export const kit = { ...kitData, discount: Number(kitData.discount) || 0 };
export const faq = faqData.items;

export const categoryOf = (id) => CATEGORIES.find((c) => c.id === id);
export const fmt = (n) => '$ ' + Number(n || 0).toLocaleString('es-AR');
export const img = (path) => (path ? '/' + String(path).replace(/^\/+/, '') : '');
export const waLink = (text) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;

// Lo mínimo que necesita el JS del navegador (carrito, kit).
export const clientData = {
  wa: WHATSAPP,
  kitDiscount: kit.discount,
  products: products.map(({ id, name, price, image, category, inKit }) => ({
    id, name, price, category, image: img(image), inKit: inKit !== false,
  })),
  zones: shipping.zones,
};
