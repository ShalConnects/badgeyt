# Changelog - Generic Boilerplate Improvements

## Summary

This codebase has been improved to be a fully generic, reusable boilerplate that can be easily customized for multiple projects.

## v1.1.1 — Cleanup

- CI: removed broken `type-check` step (JS project); lint-only job
- Removed orphan root image; replaced dead `next-sitemap` config with App Router `sitemap.js` / `robots.js`
- Sentry wrapper only when `NEXT_PUBLIC_SENTRY_DSN` is set
- Stripe price IDs + payment provider centralized in `config/app.js`
- SEO metadata wired via `libs/seo.js`; env validation includes Lemon/Sentry vars
- Added MIT `LICENSE`; tests for register/magic-link schemas

## v1.1.0 — ShipFast parity upgrades

- Magic-link + password register (`/auth/*`, `/api/auth/magic-link`, `/api/auth/register`)
- Lemon Squeezy checkout + webhook alongside Stripe
- Unified `hasAccess` entitlement updated by both payment webhooks via `setUserAccess`
- Dual-provider `ButtonCheckout` (`provider` / `NEXT_PUBLIC_PAYMENT_PROVIDER`)
- Optional OAuth provider wiring (Google/GitHub only when env is set)

## Key Improvements

### 1. Configuration System
- ✅ Created `config/app.js` - Centralized configuration for all app settings
- ✅ All hardcoded values replaced with config variables
- ✅ Environment variable support for all config options
- ✅ Helper functions for common operations (getUrl, getAppName, etc.)

### 2. Package Management
- ✅ Created `package.json` with all required dependencies
- ✅ Proper versioning and engine requirements
- ✅ Test scripts configured

### 3. Branding & Customization
- ✅ Removed all hardcoded "NextBoilerplate" references
- ✅ Header component uses config for app name
- ✅ Footer component uses config for company name and copyright
- ✅ SEO library uses config for metadata
- ✅ Swagger API docs use config for title and contact info
- ✅ Email templates use config for branding

### 4. Code Quality
- ✅ Fixed error logging (replaced console.error with logError)
- ✅ Consistent error handling across all libraries
- ✅ Removed duplicate TypeScript files (api.ts, auth-helpers.ts)
- ✅ Fixed Stripe checkout session to include customer ID

### 5. Documentation
- ✅ Created `SETUP.md` - Comprehensive setup guide
- ✅ Updated `env.example` with new configuration options
- ✅ Created `CHANGELOG.md` (this file)

## Files Modified

### Configuration
- `config/app.js` (NEW) - Centralized app configuration
- `env.example` - Added app configuration variables

### Core Files
- `app/layout.js` - Uses config for metadata
- `package.json` (NEW) - All dependencies defined

### Libraries
- `libs/stripe.js` - Uses config, fixed error logging
- `libs/resend.js` - Uses config, fixed error logging
- `libs/gpt.js` - Fixed error logging
- `libs/seo.js` - Uses config for all metadata
- `libs/swagger.js` - Uses config for API docs

### Components
- `components/Header.js` - Uses config for app name
- `components/Footer.js` - Uses config for company name

### API Routes
- `app/api/stripe/create-checkout-session/route.js` - Uses config, fixed customer ID

### Documentation
- `SETUP.md` (NEW) - Setup guide for new projects
- `CHANGELOG.md` (NEW) - This file

## Files Removed
- `libs/api.ts` - Duplicate (JS version kept)
- `libs/auth-helpers.ts` - Duplicate (JS version kept)

## How to Use for New Projects

1. Copy the codebase
2. Run `npm install`
3. Copy `env.example` to `.env.local`
4. Set environment variables OR edit `config/app.js`
5. Update:
   - App name
   - Company name
   - Email addresses
   - URLs
   - Metadata
6. Start building!

## Configuration Options

All customization can be done via:
- **Environment variables** (recommended for production)
- **Direct editing** of `config/app.js` (for development)

See `SETUP.md` for detailed instructions.

