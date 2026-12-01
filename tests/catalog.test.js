// node --test tests/   — precios autoritativos del server (lo que se cobra en Mercado Pago).
const test = require('node:test');
const assert = require('node:assert/strict');
const { PRODUCTS, KIT_DISCOUNT, kitPrice, buildItems, shippingItem } = require('../api/_catalog');

const first = (cat) => Object.keys(PRODUCTS).find((id) => PRODUCTS[id].category === cat && PRODUCTS[id].inKit);
const kit = { mate: first('mate'), bombilla: first('bombilla'), yerba: first('yerba') };

test('producto suelto: precio del catálogo, ignora cualquier precio del cliente', () => {
  const [item] = buildItems([{ id: kit.mate, qty: 2, price: 1 }]);
  assert.equal(item.unit_price, PRODUCTS[kit.mate].price);
  assert.equal(item.quantity, 2);
});

test('kit: suma de los 3 con el descuento de data/kit.json', () => {
  const [item] = buildItems([{ kit, qty: 1 }]);
  const sum = PRODUCTS[kit.mate].price + PRODUCTS[kit.bombilla].price + PRODUCTS[kit.yerba].price;
  assert.equal(item.unit_price, kitPrice(sum, KIT_DISCOUNT));
});

test('kitPrice redondea a pesos', () => {
  assert.equal(kitPrice(45500, 10), 40950);
  assert.equal(kitPrice(999, 15), 849);
  assert.equal(kitPrice(1000, 0), 1000);
});

test('rechaza kits con categoría cambiada y productos inexistentes', () => {
  assert.throws(() => buildItems([{ kit: { ...kit, mate: kit.yerba } }]), /kit inválido/);
  assert.throws(() => buildItems([{ id: 'no-existe' }]), /desconocido/);
  assert.throws(() => buildItems([]), /vacío/);
});

test('cantidad acotada entre 1 y 20', () => {
  assert.equal(buildItems([{ id: kit.mate, qty: 999 }])[0].quantity, 20);
  assert.equal(buildItems([{ id: kit.mate, qty: -3 }])[0].quantity, 1);
});

test('envío: zona desconocida falla, "a confirmar" no cobra', () => {
  assert.throws(() => shippingItem('marte'), /zona/);
  assert.equal(shippingItem('resto'), null);
  assert.equal(shippingItem('cuyo').unit_price, 4000);
});
