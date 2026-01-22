import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_APP_SUPABASE_ANON_KEY;

// Initialize Supabase client
// Note: Providers are configured in the Supabase Dashboard, not here.
const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: {
        persistSession: true, // This must be true
        autoRefreshToken: true,
        detectSessionInUrl: true
    }
});

export default supabase;