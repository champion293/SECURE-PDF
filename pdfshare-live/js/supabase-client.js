// ============================================================
// supabase-client.js
// ------------------------------------------------------------
// Supabase project ki details (already filled)
// ============================================================

const SUPABASE_URL = "https://egvikkoqpmsxpetfsqfs.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_YY9aWGb0AEfYYc982_-cyw_FM4rtFIb";

// Supabase client library CDN se index.html / view.html mein
// already load ho chuki hai (window.supabase se available hai)
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);