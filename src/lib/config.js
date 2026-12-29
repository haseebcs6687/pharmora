/** Demo mode: made-up data in memory, no database. On when asked for, or when no database is set. */
export const isDemo = import.meta.env.VITE_DEMO_MODE === 'true' || !import.meta.env.VITE_SUPABASE_URL;
