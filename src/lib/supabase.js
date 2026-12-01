import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function uploadImage(file) {
  if (!file) {
    throw new Error('Nenhum arquivo selecionado.');
  }

  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    throw new Error('Formato inválido. Envie apenas imagens JPG, PNG ou WebP.');
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error('A imagem excede o limite máximo de 5 MB.');
  }

  const extMap = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
  };
  const safeExt = extMap[file.type] || 'jpg';
  const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${safeExt}`;

  const { error } = await supabase.storage
    .from('cestas-images')
    .upload(fileName, file, {
      contentType: file.type,
      upsert: false,
    });

  if (error) throw error;

  const { data } = supabase.storage
    .from('cestas-images')
    .getPublicUrl(fileName);

  return data.publicUrl;
}