import { SUPABASE_URL, SUPABASE_ANON_KEY } from './supabase-config.js';

const SUPABASE_JS_CDN = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

try {
  const { createClient } = await import(SUPABASE_JS_CDN);
  window.lumeSupabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
} catch (error) {
  console.error('[Lume] Falha ao carregar o Supabase JS via CDN:', error);
  window.lumeSupabase = null;
  window.dispatchEvent(new CustomEvent('lume:supabase-error', { detail: error }));
}
