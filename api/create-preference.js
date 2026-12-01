// =====================================================================
//  POST /api/create-preference
//  Body: { lineas:[{id,qty} | {kit:{mate,bombilla,yerba},qty}], zona, comprador:{nombre,tel} }
//  Crea una preferencia de Checkout Pro y devuelve { init_point, order_id }.
//  Precios SIEMPRE recalculados server-side desde _catalog.
// =====================================================================

const crypto = require('crypto');
const { MercadoPagoConfig, Preference } = require('mercadopago');
const { buildItems, shippingItem, SHIPPING } = require('./_catalog');

// Datos de contacto obligatorios: sin ellos el primo no puede coordinar la entrega.
function cleanComprador(c) {
  const nombre = String((c && c.nombre) || '').trim().slice(0, 80);
  const tel = String((c && c.tel) || '').replace(/[^\d+ ]/g, '').trim().slice(0, 20);
  if (!nombre) throw new Error('Falta tu nombre');
  if (tel.replace(/\D/g, '').length < 8) throw new Error('Revisá tu número de WhatsApp');
  return { nombre, tel };
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'method not allowed' });
    return;
  }
  if (!process.env.MP_ACCESS_TOKEN) {
    res.status(500).json({ error: 'El pago online no está configurado' });
    return;
  }

  let items, envio, comprador, zona;
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    zona = body.zona;
    comprador = cleanComprador(body.comprador);
    items = buildItems(body.lineas);
    envio = shippingItem(zona);
  } catch (err) {
    res.status(400).json({ error: (err && err.message) || 'pedido inválido' });
    return;
  }

  try {
    if (envio) items.push(envio);
    const total = items.reduce((s, i) => s + i.unit_price * i.quantity, 0);
    const orderId = 'JM-' + Date.now().toString(36).toUpperCase() + '-' + crypto.randomBytes(2).toString('hex').toUpperCase();

    const host = req.headers['x-forwarded-host'] || req.headers.host;
    const proto = req.headers['x-forwarded-proto'] || 'https';
    const origin = `${proto}://${host}`;
    const back = (estado) => `${origin}/pedido?estado=${estado}&order=${orderId}`;

    const pref = new Preference(new MercadoPagoConfig({ accessToken: process.env.MP_ACCESS_TOKEN }));
    const result = await pref.create({
      body: {
        items,
        external_reference: orderId,
        metadata: {
          order_id: orderId,
          zona_label: SHIPPING[zona].label,
          envio_a_confirmar: SHIPPING[zona].aConfirmar,
          total,
          // Detalle tal cual se cobró: el webhook lo usa para el resumen al primo.
          items: items.map(({ title, quantity, unit_price }) => ({ title, quantity, unit_price })),
          comprador,
        },
        back_urls: { success: back('success'), pending: back('pending'), failure: back('failure') },
        auto_return: 'approved',
        notification_url: `${origin}/api/webhook`,
        statement_descriptor: 'JMATES',
      },
    });

    res.status(200).json({ init_point: result.init_point, order_id: orderId });
  } catch (err) {
    console.error('[create-preference]', err);
    res.status(502).json({ error: 'Mercado Pago no respondió' });
  }
};
