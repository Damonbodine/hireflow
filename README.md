# HireFlow

Applicant tracking for nonprofit hiring teams: job postings, candidates, applications, interviews, evaluations and offers.

Built with Next.js 16 (App Router), Clerk for sign-in, and Convex for the database and backend functions.

## Roles

- **HiringAdmin:** full access, manages users and departments.
- **HiringManager:** manages postings and decisions for their department.
- **Recruiter:** sources candidates and moves applications.
- **Interviewer:** sees assigned interviews and submits evaluations.

npx convex run users:activateAdmin '{"email":"you@yourorg.org"}' --prod

## Local development

```bash
npm ci
cp .env.example .env.local   # fill in your dev Convex and Clerk values
npx convex dev               # pushes functions and keeps them in sync
npm run dev
```

## Production setup

1. **Clerk:** create a production instance on your own domain, add a JWT template named `convex`, and copy its issuer URL.
2. **Convex:** create a production deployment, then:
   ```bash
   npx convex env set CLERK_JWT_ISSUER_DOMAIN https://clerk.<your-domain> --prod
   npx convex deploy
   ```
3. **Vercel:** set the variables in `.env.example` for Production, pointing at the production Convex URL and the `pk_live_`/`sk_live_` Clerk keys.
4. **First admin:** sign in once on the live site, then activate yourself from the CLI:
   ```bash
   New sign-ups get an inactive Interviewer account and see a "Waiting for access" screen until a Hiring Admin activates them under Settings > Users.
   ```
   After that, manage everyone else from the app.

Sample data for a dev deployment: `npx convex run seed:seedAll`.
