import React from 'react';
import { ArrowLeft, Calendar, Clock, Award, MessageCircle, ChevronRight } from 'lucide-react';
import Header from './Header';
import Footer from './Footer';
import { AUTHOR_ELINEIDE } from '../data/blogData';
import { slugify } from '../utils/slugify';

export default function ArticlePage({ post, allPosts = [] }) {
  if (!post) {
    return (
      <div className="min-h-screen bg-[#FDFBF7] text-[#2C221E] font-sans flex flex-col justify-between">
        <Header />
        <main className="max-w-3xl mx-auto px-4 py-32 text-center space-y-6">
          <h1 className="text-3xl font-serif text-[#4A3B32]">Artigo não encontrado</h1>
          <p className="text-[#6B5B52] font-light">
            O conteúdo que você procurou pode ter sido movido ou atualizado.
          </p>
          <a
            href="/#artigos"
            className="inline-flex items-center gap-2 bg-[#5C4033] text-white px-6 py-3 rounded-full text-sm font-medium"
          >
            <ArrowLeft className="w-4 h-4" /> Voltar para os artigos
          </a>
        </main>
        <Footer />
      </div>
    );
  }

  const relatedPosts = allPosts.filter((p) => p.id !== post.id).slice(0, 2);

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#2C221E] font-sans selection:bg-[#E29578] selection:text-white">
      <Header />

      <main className="py-12 sm:py-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Breadcrumb / Voltar */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#8C6D53]">
          <a href="/" className="hover:text-[#5C4033] transition-colors">Início</a>
          <ChevronRight className="w-3.5 h-3.5" />
          <a href="/#artigos" className="hover:text-[#5C4033] transition-colors">Artigos</a>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#5C4033] font-medium truncate max-w-[200px] sm:max-w-xs">
            {post.title}
          </span>
        </nav>

        {/* Conteúdo Principal do Artigo */}
        <article className="bg-white rounded-3xl p-8 sm:p-12 border border-[#EBE3DC] shadow-sm space-y-8">
          <header className="space-y-4 border-b border-[#F0ECE6] pb-8">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#8C6D53]">
              <span className="bg-[#FDFBF7] border border-[#EBE3DC] px-3.5 py-1 rounded-full font-medium">
                {post.category}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {post.readTime}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                {new Date(post.date).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-serif font-medium text-[#4A3B32] leading-tight">
              {post.title}
            </h1>

            <p className="text-lg text-[#6B5B52] font-light leading-relaxed">
              {post.excerpt}
            </p>
          </header>

          <div className="space-y-6 text-[#3D2E27] font-light leading-relaxed text-base sm:text-lg">
            {Array.isArray(post.content) ? (
              post.content.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))
            ) : (
              <p>{post.content}</p>
            )}
          </div>

          {/* CTA de Conversão dentro do artigo */}
          <div className="bg-[#F4EFEA]/70 rounded-2xl p-6 sm:p-8 border border-[#EBE3DC] flex flex-col sm:flex-row items-center justify-between gap-6 mt-10">
            <div className="space-y-1.5 text-center sm:text-left">
              <h2 className="font-serif text-xl text-[#4A3B32] font-medium">
                Quer encomendar uma cesta sob medida?
              </h2>
              <p className="text-sm text-[#6B5B52] font-light">
                Monte sua composição artesanal e agende sua entrega no Rio de Janeiro.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3 shrink-0">
              <a
                href="/#colecoes"
                className="bg-[#5C4033] hover:bg-[#432F25] text-white px-5 py-3 rounded-full text-sm font-medium transition-colors"
              >
                Ver Coleções
              </a>
              <a
                href={`https://wa.me/5521998332822?text=${encodeURIComponent(`Olá! Li o artigo "${post.title}" no site e gostaria de montar uma cesta.`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#20ba5a] text-white px-5 py-3 rounded-full text-sm font-medium transition-colors"
              >
                <MessageCircle className="w-4 h-4" /> WhatsApp
              </a>
            </div>
          </div>
        </article>

        {/* Autoria E-E-A-T */}
        <div className="bg-white rounded-3xl p-8 border border-[#EBE3DC] shadow-sm flex flex-col sm:flex-row items-center gap-6">
          <img
            src={AUTHOR_ELINEIDE.avatar}
            alt={AUTHOR_ELINEIDE.name}
            onError={(e) => {
              e.currentTarget.src = 'https://ui-avatars.com/api/?name=Elineide+Silva&background=D4A373&color=fff&size=200';
            }}
            className="w-20 h-20 rounded-full object-cover border-4 border-[#F4EFEA] shrink-0"
          />
          <div className="space-y-1.5 text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#D4A373]">
              <Award className="w-3.5 h-3.5" /> Escrito por
            </div>
            <h2 className="text-xl font-serif text-[#4A3B32] font-medium">
              {AUTHOR_ELINEIDE.name}
            </h2>
            <p className="text-xs text-[#8C6D53] font-medium">{AUTHOR_ELINEIDE.role}</p>
            <p className="text-sm text-[#6B5B52] font-light leading-relaxed pt-1">
              {AUTHOR_ELINEIDE.bio}
            </p>
          </div>
        </div>

        {/* Artigos Relacionados (Linkagem Interna para SEO) */}
        {relatedPosts.length > 0 && (
          <section className="space-y-6 pt-4">
            <h2 className="text-2xl font-serif text-[#4A3B32]">Continue Lendo</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {relatedPosts.map((rel) => (
                <a
                  key={rel.id}
                  href={`/artigos/${slugify(rel.title)}`}
                  className="bg-white rounded-2xl p-6 border border-[#EBE3DC] hover:border-[#D4A373] transition-all space-y-2 block"
                >
                  <span className="text-xs font-medium text-[#D4A373]">{rel.category}</span>
                  <h3 className="font-serif text-lg text-[#5C4033] font-semibold leading-snug">
                    {rel.title}
                  </h3>
                  <p className="text-xs text-[#6B5B52] font-light line-clamp-2">{rel.excerpt}</p>
                </a>
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}