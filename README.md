# Next.js Boilerplate

A comprehensive Next.js boilerplate with authentication, payments, and modern UI components. Get started in minutes, not hours.

## Features

- ⚡ **Next.js 14** with App Router
- 🔐 **Authentication** with NextAuth.js
- 💳 **Payment Processing** with Stripe + Lemon Squeezy
- 🗄️ **Database** with MongoDB & Mongoose
- 📧 **Email** with Resend (welcome, leads, magic link)
- 🎨 **UI Components** with Tailwind CSS
- 🔍 **SEO** optimized
- 🤖 **AI Integration** with OpenAI

## Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd nextjs-boilerplate
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env.local
   ```
   Fill in your environment variables in `.env.local`

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Environment Variables

See `env.example` for all required environment variables.

### Required Variables

- `MONGODB_URI` - MongoDB connection string
- `NEXTAUTH_SECRET` - Secret for NextAuth.js
- `NEXTAUTH_URL` - Your app URL

### Optional Variables

- OAuth providers (Google, GitHub)
- Stripe keys for payments
- Resend API key for emails
- OpenAI API key for AI features

## Project Structure

```
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── dashboard/         # Dashboard pages
│   ├── blog/             # Blog pages
│   └── globals.css        # Global styles
├── components/            # Reusable UI components
├── libs/                  # Utility libraries
├── models/                # Database models
└── public/               # Static assets
```

## Components

### Layout Components
- `Header` - Main navigation
- `Footer` - Site footer
- `LayoutClient` - Client-side layout wrapper

### UI Components
- `Hero` - Landing page hero section
- `FeaturesGrid` - Features showcase
- `Pricing` - Pricing plans
- `Testimonials` - Customer testimonials
- `FAQ` - Frequently asked questions
- `CTA` - Call to action sections

### Button Components
- `ButtonGradient` - Gradient styled button
- `ButtonCheckout` - Stripe checkout button
- `ButtonSignin` - Authentication button
- `ButtonLead` - Lead generation button

## API Routes

- `/api/auth/*` - NextAuth.js authentication
- `/api/auth/register` - Email/password signup
- `/api/auth/magic-link` - Request passwordless login email
- `/api/lead` - Lead management
- `/api/stripe/*` - Payment processing
- `/api/webhook/stripe` - Stripe webhooks (sets `hasAccess`)
- `/api/webhook/lemonsqueezy` - Lemon Squeezy webhooks (sets `hasAccess`)

## SEO

- App Router `app/sitemap.js` + `app/robots.js` (via `libs/seo.js`)
- Root metadata from `buildMetadata()` / `config/app.js`

## Database Models

- `User` - User accounts, `hasAccess`, Stripe / Lemon Squeezy IDs
- `Lead` - Lead generation and management

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

### Other Platforms

The boilerplate works with any platform that supports Next.js:
- Netlify
- Railway
- DigitalOcean App Platform
- AWS Amplify

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Support

- 📧 Email: support@example.com
- 💬 Discord: [Join our community](https://discord.gg/example)
- 📖 Documentation: [docs.example.com](https://docs.example.com)

## Changelog

### v1.0.0
- Initial release
- Next.js 14 with App Router
- Authentication with NextAuth.js
- Stripe payment integration
- MongoDB with Mongoose
- Tailwind CSS components
- SEO optimization
