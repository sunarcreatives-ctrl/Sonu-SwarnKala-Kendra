import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
const supabasePublishableKey = (
  (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined) ||
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)
)?.trim();

const missingVars: string[] = [];
if (!supabaseUrl) missingVars.push('VITE_SUPABASE_URL');
if (!supabasePublishableKey) missingVars.push('VITE_SUPABASE_PUBLISHABLE_KEY');

const hasPlaceholderValues =
  Boolean(supabaseUrl && supabaseUrl.includes('your-project.supabase.co')) ||
  Boolean(
    supabasePublishableKey &&
      supabasePublishableKey.includes('your-supabase-publishable-key'),
  );

export const supabaseConfigError: string | null =
  missingVars.length > 0
    ? `Missing required environment variable(s): ${missingVars.join(', ')}. Add them to .env.local for local development or Vercel Project Settings → Environment Variables for deployment.`
    : hasPlaceholderValues
      ? 'Supabase environment variables still contain placeholder values. Replace VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env.local (or Vercel) with your real Supabase project credentials.'
      : null;

// Read before createClient(), which removes the token from the address bar
export const openedFromRecoveryLink =
  typeof window !== 'undefined' && window.location.hash.includes('type=recovery');

export const supabase: SupabaseClient | null =
  supabaseUrl && supabasePublishableKey
    ? createClient(supabaseUrl, supabasePublishableKey, {
        auth: {
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: true,
        },
      })
    : null;

export function getRequiredSupabaseClient(): SupabaseClient {
  if (!supabase || supabaseConfigError) {
    throw new Error(supabaseConfigError ?? 'Supabase client is not initialized.');
  }
  return supabase;
}

export function getSiteUrl(configuredProductionUrl?: string | null): string {
  const fromSettings = configuredProductionUrl?.trim();
  if (fromSettings && !fromSettings.includes('localhost')) {
    return fromSettings.replace(/\/+$/, '');
  }
  const fromEnv = (import.meta.env.VITE_SITE_URL as string | undefined)?.trim();
  if (fromEnv && !fromEnv.includes('your-production-domain.com') && !fromEnv.includes('localhost')) {
    return fromEnv.replace(/\/+$/, '');
  }
  if (typeof window !== 'undefined' && window.location.origin) {
    return window.location.origin.replace(/\/+$/, '');
  }
  return '';
}
