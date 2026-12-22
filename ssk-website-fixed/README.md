# Sonu Swarn Kala Kendra — Luxury Jewellery Storefront & Admin CMS

Production-ready React + TypeScript + Vite + Tailwind CSS + Supabase jewellery website and admin dashboard for **Sonu Swarn Kala Kendra**, Okdenganj Chauraha, Town Hall Road, Ballia, Uttar Pradesh, India.

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, React Router
- **Backend / Database / Auth / Storage:** Supabase (PostgreSQL with Row Level Security, Supabase Auth, Supabase Storage `website-media` bucket)
- **Hosting & CI:** Vercel (SPA routing via `vercel.json`) + GitHub Actions (`.github/workflows/ci.yml`)
- **Package Manager:** `npm`

---

## Project Structure

```text
├── .github/workflows/ci.yml          # Automated typecheck, lint, and build CI
├── public/images/                    # Initial seed jewellery visuals & bullion icons
├── src/
│   ├── components/                   # Header, MetalRateStrip, HeroBanner, ProductCard, CartDrawer, Footer
│   │   └── admin/                    # Admin login & 12-section dashboard panels
│   ├── contexts/                     # AuthContext, StoreDataContext, CartContext, ToastContext
│   ├── lib/                          # supabase.ts, formatters.ts, whatsapp.ts, storage.ts
│   ├── pages/                        # HomePage, ProductsPage, ProductDetailPage, CartPage, AdminPage
│   └── types/database.ts             # Strictly typed Supabase records
├── supabase/
│   ├── migrations/                   # Schema, RLS & grants, Storage bucket, and seed SQL
│   └── functions/manage-admins/      # Optional Edge Function for super_admin team invites
├── .env.example                      # Safe template for Vite public environment variables
├── .gitignore
├── package.json
├── package-lock.json
└── vercel.json                       # Vercel SPA rewrite configuration
```

---

## Step 1: Supabase Setup

1. **Create a Supabase Project**
   - Sign in at [supabase.com](https://supabase.com) and create a new project.
   - Go to **Project Settings → API** and copy:
     - **Project URL** (`VITE_SUPABASE_URL`)
     - **Publishable Key** (`VITE_SUPABASE_PUBLISHABLE_KEY`, or legacy `anon` public key if publishable key is not yet enabled)
   - Never copy or expose the `service_role` / secret key in any frontend `VITE_` variable.

2. **Apply All SQL Migrations (in exact order)**
   - Option A (**Supabase CLI**):
     ```bash
     supabase link --project-ref YOUR_PROJECT_REF
     supabase db push
     ```
   - Option B (**Supabase Dashboard → SQL Editor**): Run each file in `supabase/migrations/` sequentially:
     1. `supabase/migrations/20260101000001_initial_schema.sql`
     2. `supabase/migrations/20260101000002_rls_and_grants.sql`
     3. `supabase/migrations/20260101000003_storage_bucket.sql`
     4. `supabase/migrations/20260101000004_seed_initial_data.sql`

   These migrations automatically:
   - Create all 9 tables (`admin_users`, `categories`, `metals`, `metal_rates`, `products`, `product_images`, `store_settings`, `website_theme`, `homepage_sections`) with UUID keys, `numeric(12,2)` money columns, foreign keys, timestamps, and indexes.
   - Create `private.is_admin()` (`SECURITY DEFINER` in non-exposed `private` schema) and enable RLS + least-privilege `GRANT`s on every table.
   - Create the `website-media` public Storage bucket (5 MB image limit, JPG/PNG/WebP/AVIF/SVG) with public read and admin-only upload/update/delete policies.
   - Seed initial store settings (Ballia address), theme colors, homepage copy, metals, metal rates, categories, and sample products.

3. **Disable Public Signups & Configure Authentication URLs**
   - In **Supabase Dashboard → Authentication → Providers → Email**:
     - Ensure **Enable Email provider** is ON.
     - Go to **Authentication → Sign In / Up** (or User Signups settings) and **disable "Allow new users to sign up"** so visitors cannot create accounts publicly.
   - In **Supabase Dashboard → Authentication → URL Configuration**:
     - **Site URL**: `https://your-production-domain.com` (your live Vercel/custom domain).
     - **Redirect URLs**: Add all of the following:
       - `http://localhost:5173/admin`
       - `https://your-production-domain.com/admin`
       - `https://*.vercel.app/admin` (if testing Vercel preview deployments)

4. **Create the First Owner Account & Assign Admin Role**
   - In **Supabase Dashboard → Authentication → Users → Add user → Create new user**:
     - Enter the owner email & strong password, check **Auto Confirm User**, and click **Create user**.
   - Copy the new user's **User UID** (UUID), then run this exact SQL in **SQL Editor** (replacing the placeholder values):

   ```sql
   INSERT INTO public.admin_users (user_id, email, full_name, role, is_active)
   VALUES (
     'PASTE-AUTH-USER-UUID-HERE',
     'owner@yourdomain.com',
     'Store Owner',
     'super_admin',
     true
   )
   ON CONFLICT (user_id) DO UPDATE
   SET role = 'super_admin', is_active = true;
   ```

5. *(Optional)* **Deploy Multi-Admin Edge Function**
   - If you want `super_admin` users to invite additional admins from **Admin → Settings**:
     ```bash
     supabase functions deploy manage-admins
     ```

---

## Step 2: Local Setup

1. **Install Node.js** (v20+ or v22 LTS recommended).
2. **Install dependencies**:
   ```bash
   npm ci
   ```
3. **Create `.env.local`** in the project root (never commit this file):
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
   VITE_SITE_URL=http://localhost:5173
   ```
4. **Run quality checks & start dev server**:
   ```bash
   npm run typecheck
   npm run lint
   npm run build
   npm run dev
   ```
5. Open `http://localhost:5173` for the storefront and `http://localhost:5173/admin` to sign in as the owner.

---

## Step 3: GitHub Upload

Verify `.env.local` is ignored by `.gitignore`, then push to GitHub:

```bash
git init
git add .
git status   # Confirm no .env or .env.local files are staged
git commit -m "Initial production ready website"
git branch -M main
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
```

---

## Step 4: Vercel Deployment

1. Import your GitHub repository in **Vercel Dashboard → Add New Project**.
2. Configure Build & Output settings:
   - **Framework Preset:** `Vite`
   - **Install Command:** `npm ci`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add Environment Variables under **Vercel Dashboard → Project → Settings → Environment Variables** (select **Production**, **Preview**, and **Development**):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
   - `VITE_SITE_URL` (set to your production `https://...` domain)
   - Never put your Supabase `service_role` or secret key in Vercel frontend variables.
4. Click **Deploy**.
   - **Important:** Whenever you add or change `VITE_*` variables in Vercel, trigger a **Redeploy** so the new Vite build bundles the updated values.
5. `vercel.json` is already configured so refreshing `/products`, `/products/traditional-gold-necklace`, `/categories/gold-jewellery`, `/cart`, or `/admin` routes cleanly to `index.html`.

---

## Step 5: Post-Deployment Verification Checklist

Test on your live deployed URL (not only localhost):
- [ ] Homepage loads rates, hero banner, categories, featured products, about, why choose us, contact, and Ballia store location from Supabase.
- [ ] Refreshing `/products`, `/products/traditional-gold-necklace`, `/categories/gold-jewellery`, `/cart`, and `/admin` returns HTTP 200 without Vercel 404.
- [ ] Cart persists after browser refresh; `"Message on WhatsApp"` includes product names, production URLs, quantities, prices, and estimated total.
- [ ] `"Call Now"` buttons trigger `tel:` links.
- [ ] No admin link appears anywhere on the public storefront.
- [ ] `/admin` opens login directly, authenticates authorized admins, blocks unauthorized users, restores session on refresh, supports password reset, and logs out cleanly.
- [ ] Admin product creation, rate updates, store settings, theme changes, and Storage image uploads persist in Supabase and appear live on the storefront.
