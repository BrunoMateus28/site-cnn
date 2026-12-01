import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Função auxiliar para upload de imagens
export async function uploadImage(file) {
  const fileExt = file.name.split('.').pop();
  const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;

  const { error } = await supabase.storage
    .from('cestas-images')
    .upload(fileName, file);

  if (error) throw error;

  const { data } = supabase.storage
    .from('cestas-images')
    .getPublicUrl(fileName);

  return data.publicUrl;
}