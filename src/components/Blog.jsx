import React from 'react';
import { Calendar, Clock, ArrowRight, Award } from 'lucide-react';
import { AUTHOR_ELINEIDE, BLOG_POSTS } from '../data/blogData';
import { slugify } from '../utils/slugify';

export default function Blog({ posts = BLOG_POSTS }) {
  const displayPosts = posts && posts.length > 0 ? posts : BLOG_POSTS;

  return (
    <section id="artigos" className="py-24 bg-[#F4EFEA]/50 border-t border-[#EBE3DC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* Cabeçalho da Seção */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#D4A373]">
            Conteúdo & Inspirações
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif text-[#4A3B32]">
            Artigos e Guias de Presentes
          </h2>
          <p className="text-[#6B5B52] font-light">
            Dicas de curadoria artesanal, harmonizações e ideias para surpreender em ocasiões pessoais e corporativas no Rio de Janeiro.
          </p>
        </div>

        {/* Grade de Artigos com Links Reais (/artigos/slug) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {displayPosts.map((post) => {
            const articleUrl = `/artigos/${slugify(post.title)}`;

            return (
              <article
                key={post.id}
                className="bg-white rounded-3xl p-8 border border-[#EBE3DC] shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-[#8C6D53]">
                    <span className="bg-[#FDFBF7] border border-[#EBE3DC] px-3 py-1 rounded-full font-medium">
                      {post.category}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {post.readTime}
                    </span>
                  </div>

                  <h3 className="text-xl font-serif font-semibold text-[#5C4033] leading-snug">
                    <a href={articleUrl} className="hover:text-[#D4A373] transition-colors">
                      {post.title}
                    </a>
                  </h3>

                  <p className="text-sm text-[#6B5B52] font-light leading-relaxed line-clamp-3">
                    {post.excerpt}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#F0ECE6] flex items-center justify-between">
                  <span className="text-xs text-[#8C6D53] inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(post.date).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}
                  </span>
                  <a
                    href={articleUrl}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5C4033] hover:text-[#D4A373] transition-colors"
                  >
                    Ler artigo <ArrowRight className="w-4 h-4" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        {/* Cartão da Fundadora - Elineide Silva */}
        <div className="bg-white rounded-3xl p-8 sm:p-10 border border-[#EBE3DC] shadow-sm max-w-4xl mx-auto flex flex-col sm:flex-row items-center gap-8">
          <div className="shrink-0">
            <img
              src={AUTHOR_ELINEIDE.avatar}
              alt={AUTHOR_ELINEIDE.name}
              onError={(e) => {
                e.currentTarget.src = 'https://ui-avatars.com/api/?name=Elineide+Silva&background=D4A373&color=fff&size=200';
              }}
              className="w-28 h-28 sm:w-32 sm:h-32 rounded-full object-cover border-4 border-[#F4EFEA] shadow-sm"
            />
          </div>
          <div className="space-y-3 text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#D4A373]">
              <Award className="w-4 h-4" /> Sobre a Fundadora
            </div>
            <div>
              <h3 className="text-2xl font-serif text-[#4A3B32] font-medium">
                {AUTHOR_ELINEIDE.name}
              </h3>
              <p className="text-xs text-[#8C6D53] font-medium mt-0.5">
                {AUTHOR_ELINEIDE.role}
              </p>
            </div>
            <p className="text-sm text-[#6B5B52] font-light leading-relaxed">
              {AUTHOR_ELINEIDE.bio}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}