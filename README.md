# GENIUS IT SOLUTIONS — Corporate Website & E-Commerce Platform

Production-grade corporate showcase, hardware catalog, e-commerce storefront, customer portal, and centralized CMS/operations Admin Dashboard built for **GENIUS IT SOLUTIONS** (Bangladesh · BDT `৳` · `Asia/Dhaka`).

## Architecture Overview

- **Frontend**: Vite + TypeScript + Tailwind CSS v4 + React 19 SPA (`src/`)
- **Backend Server**: Express (`server.ts`) serving SEO endpoints (`/robots.txt`, `/sitemap.xml`), authoritative order total calculation (`/api/orders/calculate`), and Vite middleware in dev
- **Firebase Cloud Backend**:
  - **Authentication**: Google Sign-In + Email/Password & password reset flows
  - **Cloud Firestore**: 18 collections defined in `firebase-blueprint.json` with Zero-Trust security rules in `firestore.rules`
  - **Firebase Storage**: Secured media buckets with content-type and file-size validation in `storage.rules`
  - **Cloud Functions (`functions/`)**: Transactional order verification reference implementation for Firebase Blaze-tier production deployment

## Local Development

```bash
npm install
npm run dev
```

The development server runs on `http://localhost:3000`.

### Unit & Security Invariant Tests

```bash
npm test
npm run lint
npm run build
```

## Firebase Setup & Deployment

1. **Firebase Project Config**: Configured in `firebase-applet-config.json` (project ID & named Firestore database ID).
2. **Authentication Providers**:
   - Google Sign-In is enabled out of the box.
   - To enable customer Email/Password registration and login, open **Firebase Console → Authentication → Sign-in method** and enable **Email/Password**.
3. **Deploy Firestore & Storage Rules + Indexes**:
   ```bash
   firebase deploy --only firestore:rules,firestore:indexes,storage
   ```
4. **Local Emulator Suite**:
   ```bash
   firebase emulators:start
   ```
5. **Provision Initial Super Admin (Trusted Environment)**:
   First sign in with the designated admin account, then run with Application Default Credentials:
   ```bash
   export GOOGLE_APPLICATION_CREDENTIALS="/path/to/service-account.json"
   node scripts/provision-super-admin.mjs --email "your-admin@domain.com" --name "Managing Director"
   ```
   Inside `/admin`, click **Sync Initial Catalog to Firestore** to populate initial categories, products, services, projects, blog articles, and CMS settings.
