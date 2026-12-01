import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import About from './components/About';
import Testimonials from './components/Testimonials';
import BasketCard from './components/BasketCard';
import Corporate from './components/Corporate';
import Blog from './components/Blog';
import Faq from './components/Faq';
import Footer from './components/Footer';
import AdminPanel from './components/AdminPanel';
import { BASKETS, TESTIMONIALS_DATA } from './data/basketsData';
import { BLOG_POSTS } from './data/blogData';
import { supabase } from './lib/supabase';

export default function App() {
  const isAdminRoute = typeof window !== 'undefined' && window.location.pathname === '/admin';

  const [baskets, setBaskets] = useState(BASKETS);
  const [posts, setPosts] = useState(BLOG_POSTS);
  const [testimonials, setTestimonials] = useState(TESTIMONIALS_DATA);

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

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#2C221E] font-sans selection:bg-[#E29578] selection:text-white">
      <Header />
      <Hero />
      <About />
      <Testimonials items={testimonials} />

      <section id="colecoes" className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-[#EBE3DC]">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <h2 className="text-3xl sm:text-4xl font-serif text-[#4A3B32]">Nossas Coleções</h2>
          <p className="text-[#6B5B52] font-light">
            Clique nos itens abaixo para customizar sua cesta em tempo real, veja o valor estimado e envie o pedido diretamente via WhatsApp.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {baskets.map((basket) => (
            <BasketCard key={basket.id} basket={basket} />
          ))}
        </div>
      </section>

      <Corporate />
      <Blog posts={posts} />
      <Faq />
      <Footer />
    </div>
  );
}