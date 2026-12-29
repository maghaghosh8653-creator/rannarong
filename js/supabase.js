// RannaRong - Supabase Configuration
const SUPABASE_URL = "https://wugbdxooibwvrqrhhpka.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_J_5CV3jDFdlWBfPo3Rjh0Q_Iza3WJJO";

// Keep the authenticated session available after refresh and across page visits.
window.rannaRongSupabase = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storage: window.localStorage
    }
  }
);
console.log("RannaRong Supabase initialized successfully!");
