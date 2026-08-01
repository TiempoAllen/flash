# Register form + Google sign-in — Design

Date: 2026-08-01

## Goal

Add a complete, polished register form to the Flash app and add "Continue with
Google" sign-in to both the register and login pages. The register page must
match the existing login page's visual design.

## Decisions

- **Fields:** full name, email, password, confirm password (live match check).
- **Post sign-up:** show a "check your email to verify" success state.
- **Google button:** appears on both `/login` and `/register`.
- **Auth backend:** existing client-side `@supabase/supabase-js` singleton.

## Components

### 1. `src/app/register/page.tsx` (rewrite)

Mirror the login page's visual language: dark card, ambient blur background,
`Zap` brand mark, lucide icons inside inputs, show/hide password toggles,
`AlertCircle` error banner.

Fields (top → bottom):

- Full name — `User` icon, `autoComplete="name"`, required.
- Email — `Mail` icon, `type="email"`, `autoComplete="email"`, required.
- Password — `Lock` icon + eye toggle, `autoComplete="new-password"`, required.
- Confirm password — `Lock` icon + eye toggle, required.

Behavior:

- On submit, if password !== confirm, show inline mismatch message and do NOT
  call Supabase.
- Otherwise call
  `supabase.auth.signUp({ email, password, options: { data: { full_name } } })`.
- On error, surface `error.message` in the `AlertCircle` banner.
- On success, replace the form card with a "Check your email" success state
  (`MailCheck` icon + message + "Back to login" link).
- Footer: "Already have an account? Login" → `/login`.

### 2. `src/components/google-button.tsx` (new)

Reusable outline button, full width, inline Google "G" SVG logo + "Continue with
Google". Calls:

```ts
supabase.auth.signInWithOAuth({
  provider: "google",
  options: { redirectTo: `${globalThis.location?.origin ?? ""}/dashboard` },
});
```

The browser Supabase client auto-exchanges the returned auth code on load
(`detectSessionInUrl` default), so **no callback route is required**. Accepts an
optional `label` prop (default "Continue with Google") so login/register can
differ if desired. Surfaces OAuth errors via an `onError` callback so the host
page shows them in its existing banner.

### 3. `src/app/login/page.tsx` (edit)

Add `<GoogleButton>` plus an "or continue with" divider above the existing email
form. No other changes.

## Error handling

- Supabase errors → existing red `AlertCircle` banner on each page.
- Confirm-password mismatch → inline field-level message (client-side only).

## External setup required (user-owned, one-time)

Google OAuth needs configuration in dashboards the user controls:

1. Google Cloud Console → OAuth 2.0 Client ID (Web application) → get Client ID
   + secret.
2. Supabase → Authentication → Providers → Google → enable, paste ID + secret.
3. Put Supabase's callback URL
   (`https://<project>.supabase.co/auth/v1/callback`) into Google Cloud's
   Authorized redirect URIs.
4. Supabase → Authentication → URL Configuration → add `http://localhost:3000`
   and the prod origin to Redirect URLs.

## Out of scope (YAGNI)

- Password strength meter.
- Dedicated `/auth/callback` route (client auto-exchange covers it).
- Migration to `@supabase/ssr` / server-side auth.
- Name uniqueness / profile row creation.
