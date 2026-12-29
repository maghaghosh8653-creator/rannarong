// RannaRong - Supabase Configuration

const SUPABASE_URL = "https://wugbdxooibwvrqrhhpka.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_J_5CV3jDFdlWBfPo3Rjh0Q_Iza3WJJO";

window.rannaRongSupabase = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

console.log("RannaRong Supabase initialized successfully!");
