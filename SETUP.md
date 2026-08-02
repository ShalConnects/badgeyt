# Setup Guide for New Projects

This guide will help you quickly set up this boilerplate for a new project.

## Quick Start

1. **Copy the codebase** to your new project directory

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env.local
   ```
   Edit `.env.local` and fill in all required variables.

4. **Configure your app** (optional but recommended)
   
   You can configure your app in two ways:
   
   **Option A: Environment Variables** (recommended for production)
   - Set `APP_NAME`, `APP_DESCRIPTION`, `COMPANY_NAME`, etc. in `.env.local`
   - These will override defaults in `config/app.js`
   
   **Option B: Direct Configuration**
   - Edit `config/app.js` directly
   - Update the default values for your project

5. **Run the development server**
   ```bash
   npm run dev
   ```

## Configuration

### App Configuration (`config/app.js`)

The `config/app.js` file contains all customizable app settings:

- **App Information**: Name, description, short name
- **URLs**: Base URL, site URL
- **Email**: From email, admin email, company name
- **Metadata**: SEO metadata, Open Graph settings
- **Email Templates**: Welcome email, lead notifications
- **Feature Flags**: Enable/disable features

### Environment Variables

#### Required Variables
- `MONGODB_URI` - MongoDB connection string
- `NEXTAUTH_SECRET` - Secret for NextAuth.js (generate with: `openssl rand -base64 32`)
- `NEXTAUTH_URL` - Your app URL (e.g., `http://localhost:3000`)

#### Optional App Configuration
- `APP_NAME` - Your app name (defaults to "Next.js Boilerplate")
- `APP_DESCRIPTION` - Your app description
- `APP_SHORT_NAME` - Short name for emails/branding
- `COMPANY_NAME` - Your company name
- `SUPPORT_EMAIL` - Support email address
- `SITE_URL` - Your production site URL

#### Optional Service Integrations
- OAuth providers (Google, GitHub) — GitHub button shows when `NEXT_PUBLIC_GITHUB_ENABLED=true`
- Stripe keys for payments (`NEXT_PUBLIC_STRIPE_PRICE_ID` or per-plan `NEXT_PUBLIC_STRIPE_PRICE_PRO`, etc.)
- Lemon Squeezy checkout URL + webhook secret (`NEXT_PUBLIC_PAYMENT_PROVIDER=lemonsqueezy` to default)
- Resend API key for emails (welcome, leads, magic link)
- OpenAI API key for AI features (`libs/gpt.js`)
- Redis URL for rate limiting (optional)
- Sentry DSN for error monitoring (optional — build wrapper only activates when `NEXT_PUBLIC_SENTRY_DSN` is set)

## Auth & payments (new)

- **Sign in**: `/auth/signin` — Google / optional GitHub / magic link / password
- **Register**: `/auth/register` → `POST /api/auth/register`
- **Magic link**: `POST /api/auth/magic-link` → email → `/auth/verify?token=…`
- **Access flag**: `user.hasAccess` set by Stripe + Lemon Squeezy webhooks (`/api/webhook/stripe`, `/api/webhook/lemonsqueezy`)
- **Checkout**: `ButtonCheckout` accepts `provider="stripe" | "lemonsqueezy"` (default from `NEXT_PUBLIC_PAYMENT_PROVIDER`)

## Customization Checklist

When setting up a new project, update:

- [ ] App name and description in `config/app.js` or via env vars
- [ ] Company name and branding
- [ ] Email addresses (FROM_EMAIL, ADMIN_EMAIL, SUPPORT_EMAIL)
- [ ] URLs (NEXTAUTH_URL, SITE_URL)
- [ ] Metadata (title, description, keywords, OG image)
- [ ] Email templates (if needed, in `libs/resend.js`)
- [ ] Remove or update example content in components
- [ ] Update README.md with your project details
- [ ] Set up your database models
- [ ] Configure OAuth providers (if using)
- [ ] Set up Stripe products and prices
- [ ] Configure domain and DNS settings

## Project-Specific Customization

### Email Templates
Email templates are in `libs/resend.js` and use values from `config/app.js`. 
You can customize:
- `sendWelcomeEmail()` - Welcome email for new users
- `sendLeadNotification()` - Notification when a new lead is created

### Components
All UI components are in the `components/` directory and can be customized:
- Update styling (Tailwind CSS)
- Modify content and copy
- Add/remove features

### Database Models
Add your own models in the `models/` directory following the existing patterns.

## Deployment

1. **Set environment variables** in your hosting platform
2. **Build the project**: `npm run build`
3. **Deploy** to your platform (Vercel, Netlify, etc.)

## Support

For issues or questions, refer to the main README.md or check the documentation.

