import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createClient } from '@supabase/supabase-js';
import { BLOG_POSTS, AUTHOR_ELINEIDE } from '../src/data/blogData.js';
import { slugify } from '../src/utils/slugify.js';

const SITE_URL = 'https://site-cnn.vercel.app';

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

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

async function fetchInitialData() {
  if (!supabaseUrl || !supabaseKey) {
    console.warn('⚠ Variáveis do Supabase ausentes no build. Usando dados locais padrão.');
    return { posts: BLOG_POSTS };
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
        : BLOG_POSTS,
      testimonials: tRes.data?.length ? tRes.data : undefined,
    };
  } catch (err) {
    console.warn('⚠ Falha ao consultar Supabase no prerender:', err.message);
    return { posts: BLOG_POSTS };
  }
}

const dist = path.resolve('dist');
const serverDir = path.resolve('dist-server');

const { render } = await import(
  pathToFileURL(path.join(serverDir, 'entry-server.js')).href
);

const initialData = await fetchInitialData();
const indexPath = path.join(dist, 'index.html');
const baseTemplate = fs.readFileSync(indexPath, 'utf-8');
const placeholder = '<div id="root"></div>';

if (!baseTemplate.includes(placeholder)) {
  throw new Error('Placeholder <div id="root"></div> não encontrado no dist/index.html');
}

// 1. Renderiza a Home (/)
fs.writeFileSync(
  indexPath,
  baseTemplate.replace(placeholder, `<div id="root">${render(initialData, '/')}</div>`)
);
console.log('✔ Home pré-renderizada em dist/index.html');

// 2. Renderiza uma página HTML dedicada para cada artigo (/artigos/<slug>)
const posts = initialData.posts || BLOG_POSTS;
const sitemapEntries = [
  {
    loc: `${SITE_URL}/`,
    lastmod: new Date().toISOString().split('T')[0],
    changefreq: 'weekly',
    priority: '1.0',
  },
];

for (const post of posts) {
  const slug = slugify(post.title);
  const routePath = `/artigos/${slug}`;
  const fullUrl = `${SITE_URL}${routePath}`;

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': fullUrl,
    },
    articleBody: Array.isArray(post.content) ? post.content.join('\n\n') : post.content,
    author: {
      '@type': 'Person',
      name: AUTHOR_ELINEIDE.name,
      jobTitle: AUTHOR_ELINEIDE.role,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Cesta no Ninho',
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/logo-simples.png`,
      },
    },
  };

  let articleHtml = baseTemplate
    .replace(/<title>.*?<\/title>/, `<title>${escapeHtml(post.title)} | Cesta no Ninho</title>`)
    .replace(
      /<meta name="description" content=".*?" \/>/,
      `<meta name="description" content="${escapeHtml(post.excerpt)}" />`
    )
    .replace(
      /<link rel="canonical" href=".*?" \/>/,
      `<link rel="canonical" href="${fullUrl}" />`
    )
    .replace(
      /<meta property="og:type" content=".*?" \/>/,
      `<meta property="og:type" content="article" />`
    )
    .replace(
      /<meta property="og:title" content=".*?" \/>/,
      `<meta property="og:title" content="${escapeHtml(post.title)}" />`
    )
    .replace(
      /<meta property="og:description" content=".*?" \/>/,
      `<meta property="og:description" content="${escapeHtml(post.excerpt)}" />`
    )
    .replace(
      /<meta property="og:url" content=".*?" \/>/,
      `<meta property="og:url" content="${fullUrl}" />`
    )
    .replace(
      '</head>',
      `<script type="application/ld+json">${JSON.stringify(articleSchema)}</script>\n  </head>`
    )
    .replace(placeholder, `<div id="root">${render(initialData, routePath)}</div>`);

  const articleDir = path.join(dist, 'artigos', slug);
  fs.mkdirSync(articleDir, { recursive: true });
  fs.writeFileSync(path.join(articleDir, 'index.html'), articleHtml);

  sitemapEntries.push({
    loc: fullUrl,
    lastmod: post.date || new Date().toISOString().split('T')[0],
    changefreq: 'monthly',
    priority: '0.8',
  });

  console.log(`✔ Artigo pré-renderizado: ${routePath}`);
}

// 3. Gera o sitemap.xml dinâmico na pasta dist
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries
  .map(
    (entry) => `  <url>
    <loc>${entry.loc}</loc>
    <lastmod>${entry.lastmod}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

fs.writeFileSync(path.join(dist, 'sitemap.xml'), sitemapXml);
console.log(`✔ Sitemap dinâmico gerado com ${sitemapEntries.length} URLs em dist/sitemap.xml`);

// Limpa bundle temporário do servidor
fs.rmSync(serverDir, { recursive: true, force: true });