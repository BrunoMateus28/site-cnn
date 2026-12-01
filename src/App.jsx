import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import BasketCard from './components/BasketCard';
import Testimonials from './components/Testimonials';
import About from './components/About';
import Corporate from './components/Corporate';
import Faq from './components/Faq';
import Blog from './components/Blog';
import Footer from './components/Footer';
import AdminPanel from './components/AdminPanel';
import ArticlePage from './components/ArticlePage';
import { BASKETS, TESTIMONIALS_DATA } from './data/basketsData';
import { BLOG_POSTS } from './data/blogData';
import { supabase } from './lib/supabase';
import { slugify } from './utils/slugify';

export default function App({ initialData = {}, currentPath = '/' }) {
  const pathname = typeof window !== 'undefined' ? window.location.pathname : currentPath;
  const cleanPath = pathname.replace(/\/+$/, '') || '/';

  const isAdminRoute = cleanPath === '/gestao-ninho';
  const isArticleRoute = cleanPath.startsWith('/artigos/');
  const articleSlug = isArticleRoute ? cleanPath.replace('/artigos/', '') : null;

  const [baskets, setBaskets] = useState(initialData.baskets || BASKETS);
  const [posts, setPosts] = useState(initialData.posts || BLOG_POSTS);
  const [testimonials, setTestimonials] = useState(initialData.testimonials || TESTIMONIALS_DATA);

  useEffect(() => {
    if (!isAdminRoute) return;

    let metaRobots = document.querySelector('meta[name="robots"]');
    if (!metaRobots) {
      metaRobots = document.createElement('meta');
      metaRobots.name = 'robots';
      document.head.appendChild(metaRobots);
    }
    metaRobots.content = 'noindex, nofollow';
  }, [isAdminRoute]);

  useEffect(() => {
    if (isAdminRoute) return;

    async function loadDynamicContent() {
      const [bRes, pRes, tRes] = await Promise.all([
        supabase.from('baskets').select('*').order('sort_order', { ascending: true }),
        supabase.from('posts').select('*').order('published_date', { ascending: false }),
        supabase.from('testimonials').select('*').order('created_at', { ascending: false }),
      ]);

      if (bRes.data?.length) {
        setBaskets(
          bRes.data.map((b) => ({
            id: b.id,
            title: b.title,
            description: b.description,
            image: b.image_url,
            basePrice: Number(b.base_price) || 0,
            defaultItems: b.items,
          }))
        );
      }
      if (pRes.data?.length) {
        setPosts(
          pRes.data.map((p) => ({
            id: p.id,
            title: p.title,
            excerpt: p.excerpt,
            category: p.category,
            readTime: p.read_time,
            date: p.published_date,
            content: p.content,
          }))
        );
      }
      if (tRes.data?.length) {
        setTestimonials(tRes.data);
      }
    }

    loadDynamicContent();
  }, [isAdminRoute]);

  if (isAdminRoute) {
    return <AdminPanel />;
  }

  if (isArticleRoute) {
    const activePost = posts.find((p) => slugify(p.title) === articleSlug);
    return <ArticlePage post={activePost} allPosts={posts} />;
  }

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#2C221E] font-sans selection:bg-[#E29578] selection:text-white">
      <Header />
      <Hero />

      <section id="colecoes" className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <h2 className="text-3xl sm:text-4xl font-serif text-[#4A3B32]">Nossas Coleções</h2>
          <p className="text-[#6B5B52] font-light">
            Escolha sua cesta base, personalize com itens adicionais em tempo real e envie o pedido diretamente via WhatsApp.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {baskets.map((basket) => (
            <BasketCard key={basket.id} basket={basket} />
          ))}
        </div>
      </section>

      <Testimonials items={testimonials} />
      <About />
      <Corporate />
      <Faq />
      <Blog posts={posts} />
      <Footer />
    </div>
  );
}