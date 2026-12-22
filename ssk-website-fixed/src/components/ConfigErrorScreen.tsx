import { AlertTriangle, Terminal } from 'lucide-react';

export function ConfigErrorScreen({ message }: { message: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-cream p-6">
      <div className="glass-luxury-card max-w-xl rounded-3xl p-8">
        <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-burgundy/10 text-burgundy">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h1 className="font-display text-2xl font-bold text-burgundy">
          Supabase Configuration Required
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-espresso/85">{message}</p>

        <div className="mt-5 rounded-2xl border border-gold/40 bg-white/80 p-4 text-xs text-espresso">
          <div className="mb-2 flex items-center gap-2 font-semibold text-burgundy">
            <Terminal className="h-4 w-4" />
            <span>Required Environment Variables (.env.local or Vercel)</span>
          </div>
          <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-espresso/90">
{`VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
VITE_SITE_URL=https://your-production-domain.com`}
          </pre>
        </div>

        <p className="mt-4 text-xs text-espresso/70">
          Never place your Supabase secret or service role key in any{' '}
          <code className="rounded bg-gold/20 px-1 py-0.5 font-mono">VITE_</code> variable.
          Restart the Vite dev server or trigger a new Vercel deployment after saving environment
          variables.
        </p>
      </div>
    </div>
  );
}
