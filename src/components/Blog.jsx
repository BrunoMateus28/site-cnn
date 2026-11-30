import React, { useState } from 'react';
import { BookOpen, Calendar, Clock, ArrowRight, X, Award } from 'lucide-react';
import { AUTHOR_ELINEIDE, BLOG_POSTS } from '../data/blogData';

export default function Blog() {
  const [selectedPost, setSelectedPost] = useState(null);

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

        {/* Grid de Artigos */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {BLOG_POSTS.map((post) => (
            <article
              key={post.id}
              className="bg-white rounded-3xl p-8 border border-[#EBE3DC] shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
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
                  {post.title}
                </h3>

                <p className="text-sm text-[#6B5B52] font-light leading-relaxed">
                  {post.excerpt}
                </p>
              </div>

              <div className="pt-6 mt-6 border-t border-[#F0ECE6] flex items-center justify-between">
                <span className="text-xs text-[#8C6D53] inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  {new Date(post.date).toLocaleDateString('pt-BR')}
                </span>

                <button
                  onClick={() => setSelectedPost(post)}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5C4033] hover:text-[#D4A373] transition-colors cursor-pointer"
                >
                  Ler artigo <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* Cartão da Autora - Elineide Silva */}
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
              <Award className="w-4 h-4" /> Sobre a Autora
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

      {/* Modal de Leitura do Artigo */}
      {selectedPost && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedPost(null)}
        >
          <div
            className="bg-[#FDFBF7] max-w-2xl w-full max-h-[85vh] overflow-y-auto rounded-3xl p-8 sm:p-10 border border-[#EBE3DC] shadow-xl space-y-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedPost(null)}
              className="absolute top-6 right-6 p-2 rounded-full bg-white border border-[#EBE3DC] text-[#5C4033] hover:bg-[#F4EFEA] cursor-pointer"
              aria-label="Fechar artigo"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-2 pr-8">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#D4A373]">
                {selectedPost.category} • {selectedPost.readTime}
              </span>
              <h3 className="text-2xl sm:text-3xl font-serif text-[#4A3B32] leading-tight">
                {selectedPost.title}
              </h3>
            </div>

            <div className="space-y-4 text-[#5C4033] font-light leading-relaxed text-base">
              {selectedPost.content.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            <div className="pt-6 border-t border-[#EBE3DC] flex items-center gap-4">
              <img
                src={AUTHOR_ELINEIDE.avatar}
                alt={AUTHOR_ELINEIDE.name}
                onError={(e) => {
                  e.currentTarget.src = 'https://ui-avatars.com/api/?name=Elineide+Silva&background=D4A373&color=fff&size=100';
                }}
                className="w-12 h-12 rounded-full object-cover border border-[#EBE3DC]"
              />
              <div>
                <p className="text-sm font-serif font-bold text-[#4A3B32]">
                  Escrito por {AUTHOR_ELINEIDE.name}
                </p>
                <p className="text-xs text-[#8C6D53]">{AUTHOR_ELINEIDE.role}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}