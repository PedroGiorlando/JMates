// Comportamiento común a todas las páginas: contador del carrito,
// botones "agregar" y menú mobile.
import { add, count, productById, toast } from './cart.js';

function renderCount() {
  const n = count();
  document.querySelectorAll('[data-cart-count]').forEach((el) => {
    el.textContent = String(n);
    el.hidden = n === 0;
  });
}
renderCount();
document.addEventListener('cart:change', renderCount);
window.addEventListener('storage', renderCount); // otra pestaña modificó el carrito

// Cualquier botón con data-add="<id>" agrega ese producto (cantidad opcional en data-qty).
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-add]');
  if (!btn) return;
  const p = productById(btn.dataset.add);
  if (!p) return;
  add({ id: p.id, qty: Number(btn.dataset.qty) || 1 });
  toast(`${p.name} — agregado`, { href: '/carrito', label: 'Ver carrito' });
});

// Menú mobile
const menuBtn = document.querySelector('[data-menu]');
const nav = document.getElementById('nav');
menuBtn?.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
});
nav?.addEventListener('click', (e) => {
  if (e.target.closest('a')) {
    nav.classList.remove('open');
    menuBtn?.setAttribute('aria-expanded', 'false');
  }
});
