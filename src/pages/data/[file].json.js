// Publica data/*.json en /data/<file>.json para que el panel admin lea el estado actual.
import products from '../../../data/products.json';
import shipping from '../../../data/shipping.json';
import kit from '../../../data/kit.json';
import faq from '../../../data/faq.json';

const FILES = { products, shipping, kit, faq };

export function getStaticPaths() {
  return Object.keys(FILES).map((file) => ({ params: { file } }));
}

export function GET({ params }) {
  return new Response(JSON.stringify(FILES[params.file]), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
