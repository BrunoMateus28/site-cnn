import React, { useState, useEffect } from 'react';
import { supabase, uploadImage } from '../lib/supabase';
import { Plus, Trash2, Edit2, LogOut, Save, X, Image as ImageIcon, Package, FileText, MessageSquareQuote, RefreshCw } from 'lucide-react';

export default function AdminPanel() {
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [tab, setTab] = useState('baskets');

  const [baskets, setBaskets] = useState([]);
  const [posts, setPosts] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(false);

  const [editingBasket, setEditingBasket] = useState(null);
  const [editingPost, setEditingPost] = useState(null);
  const [editingTestimonial, setEditingTestimonial] = useState(null);
  const [publishing, setPublishing] = useState(false);

  const triggerDeploy = async () => {
    const hookUrl = import.meta.env.VITE_VERCEL_DEPLOY_HOOK;
    if (!hookUrl) {
      alert('Deploy Hook ainda não configurado nas variáveis de ambiente.');
      return;
    }
    setPublishing(true);
    try {
      await fetch(hookUrl, { method: 'POST' });
      alert('Atualização enviada! Em cerca de 30 segundos o Google e os visitantes verão a nova versão estática.');
    } catch {
      alert('Erro ao solicitar atualização do site.');
    }
    setPublishing(false);
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session) fetchAll();
  }, [session]);

  const fetchAll = async () => {
    setLoading(true);
    const [bRes, pRes, tRes] = await Promise.all([
      supabase.from('baskets').select('*').order('sort_order', { ascending: true }),
      supabase.from('posts').select('*').order('published_date', { ascending: false }),
      supabase.from('testimonials').select('*').order('created_at', { ascending: false }),
    ]);
    if (bRes.data) setBaskets(bRes.data);
    if (pRes.data) setPosts(pRes.data);
    if (tRes.data) setTestimonials(tRes.data);
    setLoading(false);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setAuthError('E-mail ou senha inválidos.');
  };

  // --- CRUD PRODUTOS / CESTAS ---
  const saveBasket = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      let imageUrl = editingBasket.image_url;
      if (editingBasket.newFile) {
        imageUrl = await uploadImage(editingBasket.newFile);
      }

      const cleanItems = (editingBasket.items || []).filter((i) => i.name.trim() !== '');

      const payload = {
        title: editingBasket.title,
        description: editingBasket.description,
        image_url: imageUrl,
        base_price: parseFloat(editingBasket.base_price) || 0,
        items: cleanItems,
        sort_order: Number(editingBasket.sort_order) || 0,
      };

      if (editingBasket.id) {
        const { error } = await supabase.from('baskets').update(payload).eq('id', editingBasket.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('baskets').insert([payload]);
        if (error) throw error;
      }
      setEditingBasket(null);
      await fetchAll();
    } catch (err) {
      alert('Erro ao salvar produto: ' + err.message);
    }
    setLoading(false);
  };

  const deleteRecord = async (table, id) => {
    if (!confirm('Tem certeza que deseja remover este item permanentemente?')) return;
    await supabase.from(table).delete().eq('id', id);
    fetchAll();
  };

  // --- CRUD ARTIGOS ---
  const savePost = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const paragraphs = typeof editingPost.contentText === 'string'
        ? editingPost.contentText.split('\n\n').map((p) => p.trim()).filter(Boolean)
        : editingPost.content;

      const payload = {
        title: editingPost.title,
        excerpt: editingPost.excerpt,
        category: editingPost.category,
        read_time: editingPost.read_time || '4 min de leitura',
        content: paragraphs,
      };

      if (editingPost.id) {
        const { error } = await supabase.from('posts').update(payload).eq('id', editingPost.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('posts').insert([payload]);
        if (error) throw error;
      }
      setEditingPost(null);
      await fetchAll();
    } catch (err) {
      alert('Erro ao salvar artigo: ' + err.message);
    }
    setLoading(false);
  };

  // --- CRUD DEPOIMENTOS ---
  const saveTestimonial = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        quote: editingTestimonial.quote,
        author: editingTestimonial.author,
      };
      if (editingTestimonial.id) {
        const { error } = await supabase.from('testimonials').update(payload).eq('id', editingTestimonial.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('testimonials').insert([payload]);
        if (error) throw error;
      }
      setEditingTestimonial(null);
      await fetchAll();
    } catch (err) {
      alert('Erro ao salvar depoimento: ' + err.message);
    }
    setLoading(false);
  };

  if (!session) {
    return (
      <div className="min-h-screen bg-[#FDFBF7] flex items-center justify-center p-4">
        <form onSubmit={handleLogin} className="bg-white p-8 rounded-3xl border border-[#EBE3DC] shadow-sm max-w-md w-full space-y-5">
          <div className="text-center space-y-1">
            <h1 className="text-2xl font-serif text-[#4A3B32]">Painel Cesta no Ninho</h1>
            <p className="text-xs text-[#8C6D53]">Acesso restrito para gerenciamento do site</p>
          </div>
          {authError && <p className="text-xs text-red-600 bg-red-50 p-3 rounded-xl">{authError}</p>}
          <div>
            <label className="text-xs font-medium text-[#5C4033] block mb-1">E-mail</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-[#EBE3DC] text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-[#5C4033] block mb-1">Senha</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-[#EBE3DC] text-sm"
            />
          </div>
          <button type="submit" className="w-full bg-[#5C4033] hover:bg-[#432F25] text-white py-3 rounded-full text-sm font-medium">
            Entrar no Painel
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#2C221E] pb-20">
      <header className="bg-white border-b border-[#EBE3DC] px-6 py-4 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-20">
        <div className="flex items-center gap-4">
          <h1 className="font-serif text-xl text-[#4A3B32]">Gerenciador — Cesta no Ninho</h1>
          <a href="/" className="text-xs text-[#D4A373] font-medium underline">Abrir site</a>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={triggerDeploy}
            disabled={publishing}
            className="inline-flex items-center gap-1.5 bg-[#F4EFEA] hover:bg-[#EBE3DC] text-[#5C4033] px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${publishing ? 'animate-spin' : ''}`} />
            {publishing ? 'Publicando...' : 'Atualizar SEO / Site Estático'}
          </button>
          <button
            onClick={() => supabase.auth.signOut()}
            className="inline-flex items-center gap-1.5 text-xs text-[#5C4033] hover:text-red-600 cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Sair
          </button>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 pt-8 space-y-8">
        <div className="flex flex-wrap gap-2 border-b border-[#EBE3DC] pb-4">
          <button
            onClick={() => setTab('baskets')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-colors cursor-pointer ${
              tab === 'baskets' ? 'bg-[#5C4033] text-white' : 'bg-white text-[#5C4033] border border-[#EBE3DC]'
            }`}
          >
            <Package className="w-4 h-4" /> Produtos e Cestas ({baskets.length})
          </button>
          <button
            onClick={() => setTab('posts')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-colors cursor-pointer ${
              tab === 'posts' ? 'bg-[#5C4033] text-white' : 'bg-white text-[#5C4033] border border-[#EBE3DC]'
            }`}
          >
            <FileText className="w-4 h-4" /> Artigos / Blog ({posts.length})
          </button>
          <button
            onClick={() => setTab('testimonials')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-colors cursor-pointer ${
              tab === 'testimonials' ? 'bg-[#5C4033] text-white' : 'bg-white text-[#5C4033] border border-[#EBE3DC]'
            }`}
          >
            <MessageSquareQuote className="w-4 h-4" /> Depoimentos ({testimonials.length})
          </button>
        </div>

        {/* ABA 1: PRODUTOS / CESTAS */}
        {tab === 'baskets' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-serif text-[#4A3B32]">Produtos e Cestas da Vitrine</h2>
                <p className="text-xs text-[#8C6D53]">Defina o valor base da cesta e os itens adicionais opcionais.</p>
              </div>
              <button
                onClick={() =>
                  setEditingBasket({
                    title: '',
                    description: '',
                    image_url: '',
                    base_price: '',
                    sort_order: baskets.length + 1,
                    items: [],
                  })
                }
                className="inline-flex items-center justify-center gap-2 bg-[#D4A373] hover:bg-[#c29161] text-white px-5 py-2.5 rounded-full text-sm font-medium cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Adicionar Produto / Cesta
              </button>
            </div>

            {editingBasket && (
              <form onSubmit={saveBasket} className="bg-white p-6 sm:p-8 rounded-3xl border border-[#EBE3DC] shadow-sm space-y-5">
                <div className="flex justify-between items-center border-b border-[#F0ECE6] pb-3">
                  <h3 className="font-serif text-lg text-[#4A3B32]">
                    {editingBasket.id ? `Editando: ${editingBasket.title}` : 'Novo Produto / Cesta'}
                  </h3>
                  <button type="button" onClick={() => setEditingBasket(null)} className="text-[#8C6D53] hover:text-black">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div className="sm:col-span-2">
                    <label className="text-xs font-medium text-[#5C4033] block mb-1">Nome do Produto / Cesta *</label>
                    <input
                      placeholder="Ex: Cesta Café da Manhã"
                      required
                      value={editingBasket.title}
                      onChange={(e) => setEditingBasket({ ...editingBasket, title: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-[#EBE3DC] text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-[#5C4033] block mb-1">Valor Base (R$) *</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="150.00"
                      required
                      value={editingBasket.base_price ?? ''}
                      onChange={(e) => setEditingBasket({ ...editingBasket, base_price: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-[#EBE3DC] text-sm font-medium"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-[#5C4033] block mb-1">Ordem na vitrine</label>
                    <input
                      type="number"
                      value={editingBasket.sort_order ?? 0}
                      onChange={(e) => setEditingBasket({ ...editingBasket, sort_order: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-[#EBE3DC] text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-[#5C4033] block mb-1">Descrição (O que já vem na cesta base) *</label>
                  <textarea
                    placeholder="Descreva os itens inclusos no valor base e os detalhes da cesta..."
                    required
                    rows={3}
                    value={editingBasket.description}
                    onChange={(e) => setEditingBasket({ ...editingBasket, description: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#EBE3DC] text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-medium text-[#5C4033] flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-[#D4A373]" /> Foto Principal *
                  </label>
                  {editingBasket.image_url && !editingBasket.newFile && (
                    <img src={editingBasket.image_url} alt="Prévia" className="w-24 h-24 rounded-xl object-cover border border-[#EBE3DC]" />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    required={!editingBasket.image_url}
                    onChange={(e) => setEditingBasket({ ...editingBasket, newFile: e.target.files[0] })}
                    className="text-sm block"
                  />
                </div>

                {/* Lista de Itens Adicionais */}
                <div className="space-y-3 bg-[#FDFBF7] p-4 sm:p-5 rounded-2xl border border-[#EBE3DC]">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold uppercase tracking-wider text-[#8C6D53]">
                      Itens Adicionais Opcionais (R$)
                    </label>
                    <span className="text-xs font-bold text-[#5C4033]">
                      Base: R$ {(parseFloat(editingBasket.base_price) || 0).toFixed(2)}
                    </span>
                  </div>

                  {(editingBasket.items || []).map((item, idx) => (
                    <div key={idx} className="flex flex-col sm:flex-row gap-2">
                      <input
                        placeholder="Nome do adicional (ex: Caneca personalizada, Balão, Vinho)"
                        required
                        value={item.name}
                        onChange={(e) => {
                          const updated = [...editingBasket.items];
                          updated[idx].name = e.target.value;
                          setEditingBasket({ ...editingBasket, items: updated });
                        }}
                        className="flex-1 px-3 py-2 rounded-xl border border-[#EBE3DC] bg-white text-sm"
                      />
                      <div className="flex gap-2">
                        <input
                          type="number"
                          step="0.01"
                          placeholder="Valor (+ R$)"
                          required
                          value={item.price}
                          onChange={(e) => {
                            const updated = [...editingBasket.items];
                            updated[idx].price = parseFloat(e.target.value) || 0;
                            setEditingBasket({ ...editingBasket, items: updated });
                          }}
                          className="w-32 px-3 py-2 rounded-xl border border-[#EBE3DC] bg-white text-sm"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const updated = editingBasket.items.filter((_, i) => i !== idx);
                            setEditingBasket({ ...editingBasket, items: updated });
                          }}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-xl"
                          title="Remover adicional"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() =>
                      setEditingBasket({
                        ...editingBasket,
                        items: [...(editingBasket.items || []), { name: '', price: 0 }],
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#5C4033] hover:text-[#D4A373] pt-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Adicionar item extra opcional
                  </button>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    disabled={loading}
                    type="submit"
                    className="inline-flex items-center gap-2 bg-[#5C4033] hover:bg-[#432F25] text-white px-6 py-2.5 rounded-full text-sm font-medium cursor-pointer"
                  >
                    <Save className="w-4 h-4" /> {loading ? 'Salvando...' : 'Salvar Produto'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingBasket(null)}
                    className="px-5 py-2.5 rounded-full text-sm text-[#6B5B52] hover:bg-[#F4EFEA]"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            )}

            {/* Listagem de Produtos Cadastrados */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {baskets.map((b) => (
                <div key={b.id} className="bg-white p-4 rounded-2xl border border-[#EBE3DC] flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <img src={b.image_url} alt={b.title} className="w-16 h-16 rounded-xl object-cover shrink-0 border border-[#EBE3DC]" />
                    <div className="truncate">
                      <h4 className="font-serif font-semibold text-[#4A3B32] truncate">{b.title}</h4>
                      <p className="text-xs text-[#8C6D53]">
                        Base: <strong>R$ {Number(b.base_price || 0).toFixed(2)}</strong> • {b.items?.length || 0} adicionais
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-1.5 shrink-0">
                    <button
                      onClick={() => setEditingBasket(b)}
                      className="p-2 text-[#5C4033] hover:bg-[#F4EFEA] rounded-lg cursor-pointer"
                      title="Editar produto"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteRecord('baskets', b.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                      title="Excluir produto"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ABA 2: ARTIGOS */}
        {tab === 'posts' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-serif text-[#4A3B32]">Artigos do Blog</h2>
              <button
                onClick={() => setEditingPost({ title: '', category: 'Guias de Presentes', excerpt: '', contentText: '' })}
                className="inline-flex items-center gap-2 bg-[#D4A373] text-white px-4 py-2 rounded-full text-sm font-medium cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Novo Artigo
              </button>
            </div>

            {editingPost && (
              <form onSubmit={savePost} className="bg-white p-6 rounded-3xl border border-[#EBE3DC] space-y-4">
                <div className="flex justify-between">
                  <h3 className="font-serif text-lg">{editingPost.id ? 'Editar Artigo' : 'Novo Artigo'}</h3>
                  <button type="button" onClick={() => setEditingPost(null)}><X className="w-5 h-5" /></button>
                </div>
                <input
                  placeholder="Título do artigo"
                  required
                  value={editingPost.title}
                  onChange={(e) => setEditingPost({ ...editingPost, title: e.target.value })}
                  className="w-full px-4 py-2 rounded-xl border border-[#EBE3DC] text-sm"
                />
                <input
                  placeholder="Categoria (ex: Corporativo, Guias de Presentes)"
                  required
                  value={editingPost.category}
                  onChange={(e) => setEditingPost({ ...editingPost, category: e.target.value })}
                  className="w-full px-4 py-2 rounded-xl border border-[#EBE3DC] text-sm"
                />
                <textarea
                  placeholder="Resumo curto (aparece no card)"
                  required
                  rows={2}
                  value={editingPost.excerpt}
                  onChange={(e) => setEditingPost({ ...editingPost, excerpt: e.target.value })}
                  className="w-full px-4 py-2 rounded-xl border border-[#EBE3DC] text-sm"
                />
                <textarea
                  placeholder="Texto completo (separe os parágrafos dando Enter duas vezes)"
                  required
                  rows={6}
                  value={editingPost.contentText ?? (editingPost.content || []).join('\n\n')}
                  onChange={(e) => setEditingPost({ ...editingPost, contentText: e.target.value })}
                  className="w-full px-4 py-2 rounded-xl border border-[#EBE3DC] text-sm"
                />
                <button disabled={loading} type="submit" className="inline-flex items-center gap-2 bg-[#5C4033] text-white px-6 py-2.5 rounded-full text-sm cursor-pointer">
                  <Save className="w-4 h-4" /> Salvar Artigo
                </button>
              </form>
            )}

            <div className="space-y-3">
              {posts.map((p) => (
                <div key={p.id} className="bg-white p-4 rounded-2xl border border-[#EBE3DC] flex items-center justify-between gap-4">
                  <div>
                    <span className="text-[11px] uppercase text-[#D4A373] font-semibold">{p.category}</span>
                    <h4 className="font-serif font-semibold">{p.title}</h4>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setEditingPost(p)} className="p-2 text-[#5C4033] hover:bg-[#F4EFEA] rounded-lg cursor-pointer"><Edit2 className="w-4 h-4" /></button>
                    <button onClick={() => deleteRecord('posts', p.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ABA 3: DEPOIMENTOS */}
        {tab === 'testimonials' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-serif text-[#4A3B32]">Depoimentos de Clientes</h2>
              <button
                onClick={() => setEditingTestimonial({ author: '', quote: '' })}
                className="inline-flex items-center gap-2 bg-[#D4A373] text-white px-4 py-2 rounded-full text-sm font-medium cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Novo Depoimento
              </button>
            </div>

            {editingTestimonial && (
              <form onSubmit={saveTestimonial} className="bg-white p-6 rounded-3xl border border-[#EBE3DC] space-y-4">
                <div className="flex justify-between">
                  <h3 className="font-serif text-lg">{editingTestimonial.id ? 'Editar Depoimento' : 'Novo Depoimento'}</h3>
                  <button type="button" onClick={() => setEditingTestimonial(null)}><X className="w-5 h-5" /></button>
                </div>
                <input
                  placeholder="Nome do cliente (ex: Renata Laranjeira)"
                  required
                  value={editingTestimonial.author}
                  onChange={(e) => setEditingTestimonial({ ...editingTestimonial, author: e.target.value })}
                  className="w-full px-4 py-2 rounded-xl border border-[#EBE3DC] text-sm"
                />
                <textarea
                  placeholder="Depoimento do cliente"
                  required
                  rows={3}
                  value={editingTestimonial.quote}
                  onChange={(e) => setEditingTestimonial({ ...editingTestimonial, quote: e.target.value })}
                  className="w-full px-4 py-2 rounded-xl border border-[#EBE3DC] text-sm"
                />
                <button disabled={loading} type="submit" className="inline-flex items-center gap-2 bg-[#5C4033] text-white px-6 py-2.5 rounded-full text-sm cursor-pointer">
                  <Save className="w-4 h-4" /> Salvar Depoimento
                </button>
              </form>
            )}

            <div className="space-y-3">
              {testimonials.map((t) => (
                <div key={t.id} className="bg-white p-4 rounded-2xl border border-[#EBE3DC] flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm italic text-[#6B5B52]">"{t.quote}"</p>
                    <p className="text-xs font-serif font-bold text-[#5C4033] mt-1">— {t.author}</p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button onClick={() => setEditingTestimonial(t)} className="p-2 text-[#5C4033] hover:bg-[#F4EFEA] rounded-lg cursor-pointer"><Edit2 className="w-4 h-4" /></button>
                    <button onClick={() => deleteRecord('testimonials', t.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}