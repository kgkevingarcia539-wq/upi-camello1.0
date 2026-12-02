import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { urlSupabase } from './supabase-url';

/**
 * Cliente de Supabase con la service_role key. Salta RLS, así que
 * solo se usa en el servidor (Server Actions) y nunca llega al navegador.
 */
export function crearClienteAdmin() {
  const url = urlSupabase();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!url || !serviceKey) {
    throw new Error(
      'Falta SUPABASE_SERVICE_ROLE_KEY en .env.local (Supabase > Project Settings > API Keys).'
    );
  }

  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
