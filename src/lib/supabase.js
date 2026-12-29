import { createClient } from '@supabase/supabase-js';
import { isDemo } from './config';

/** Null in demo mode, where nothing may reach for a database. */
export const supabase = isDemo
  ? null
  : createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY);
