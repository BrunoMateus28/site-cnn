import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createClient } from '@supabase/supabase-js';

// Carrega .env local caso esteja rodando fora da Vercel
const envPath = path.resolve('.env');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf-8');
  envContent.split('\n').forEach((line) => {
    const [key, ...valParts] = line.split('=');
    if (key && valParts.length > 0 && !process.env[key.trim()]) {
      process.env[key.trim()] = valParts.join('=').trim().replace(/^["']|["']$/g, '');
    }
  });
}

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

async function fetchInitialData() {
  if (!supabaseUrl || !supabaseKey) {
    console.warn('⚠ Variáveis do Supabase ausentes no build. Usando dados locais padrão.');
    return {};
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseKey);
    const [bRes, pRes, tRes] = await Promise.all([
      supabase.from('baskets').select('*').order('sort_order', { ascending: true }),
      supabase.from('posts').select('*').order('published_date', { ascending: false }),
      supabase.from('testimonials').select('*').order('created_at', { ascending: false }),
    ]);

    return {
      baskets: bRes.data?.length
        ? bRes.data.map((b) => ({
            id: b.id,
            title: b.title,
            description: b.description,
            image: b.image_url,
            basePrice: Number(b.base_price) || 0,
            defaultItems: b.items,
          }))
        : undefined,
      posts: pRes.data?.length
        ? pRes.data.map((p) => ({
            id: p.id,
            title: p.title,
            excerpt: p.excerpt,
            category: p.category,
            readTime: p.read_time,
            date: p.published_date,
            content: p.content,
          }))
        : undefined,
      testimonials: tRes.data?.length ? tRes.data : undefined,
    };
  } catch (err) {
    console.warn('⚠ Falha ao consultar Supabase no prerender:', err.message);
    return {};
  }
}

const dist = path.resolve('dist');
const serverDir = path.resolve('dist-server');

const { render } = await import(
  pathToFileURL(path.join(serverDir, 'entry-server.js')).href
);

const initialData = await fetchInitialData();
const indexPath = path.join(dist, 'index.html');
const template = fs.readFileSync(indexPath, 'utf-8');
const placeholder = '<div id="root"></div>';

if (!template.includes(placeholder)) {
  throw new Error('Placeholder <div id="root"></div> não encontrado no dist/index.html');
}

fs.writeFileSync(indexPath, template.replace(placeholder, `<div id="root">${render(initialData)}</div>`));
fs.rmSync(serverDir, { recursive: true, force: true });

console.log('✔ Página inicial pré-renderizada com dados atualizados em dist/index.html');