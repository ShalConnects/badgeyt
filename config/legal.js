import { appConfig } from '@/config/app'

const contact = appConfig.supportEmail
const site = appConfig.shortName

/** Shared legal docs — Privacy + Terms */
export const legal = {
  privacy: {
    title: 'Privacy Policy',
    updated: 'August 22, 2026',
    sections: [
      {
        heading: 'What this covers',
        body: `${site} helps you scan YouTube channels, stamp milestone badges on thumbnails, and export or push them. This policy explains what we collect and why.`,
      },
      {
        heading: 'Information we collect',
        body: 'Account details (name, email) when you sign in; Google account identifiers used for authentication; YouTube channel and video metadata (including titles, IDs, thumbnails, and view counts) when you use the tool; OAuth tokens needed to read your channel and optionally update thumbnails on videos you own; project preferences you save; and payment-related details handled by our payment providers if you upgrade.',
      },
      {
        heading: 'How we use it',
        body: 'To run the product (sign-in, scan, compose, export, push), keep your projects, process purchases, send essential account email, and improve reliability and support. We use Google user data only to provide or improve these user-facing features—not to train AI/ML models, serve ads, or determine creditworthiness.',
      },
      {
        heading: 'Sharing of Google user data',
        body: `We do not sell Google user data. We do not share, transfer, or disclose Google user data to third parties for advertising, data brokerage, or unrelated marketing. We disclose Google user data only to service providers that process it on our behalf to operate ${site}: Google (OAuth and YouTube Data API), our hosting/database provider, and—when you purchase—payment processors (Stripe and/or Lemon Squeezy). We may also disclose data if required by law, to protect security or prevent abuse, or as part of a merger, acquisition, or sale of assets with notice where required. Recipients may process data only to provide their services to us, except where they act under their own terms when you interact with them directly (for example, Google or a payment checkout).`,
      },
      {
        heading: 'Retention & security',
        body: 'We keep data only as long as needed for the service and legal obligations, and use reasonable safeguards against unauthorized access. YouTube OAuth tokens are stored securely and used only for channel access and thumbnail push you request.',
      },
      {
        heading: 'Your choices',
        body: 'You can disconnect Google, delete projects, or request account deletion. You can also revoke access in your Google Account permissions. Contact us if you need help exercising those rights.',
      },
      {
        heading: 'Contact',
        body: 'Questions about privacy:',
        email: contact,
      },
    ],
  },
  terms: {
    title: 'Terms of Service',
    updated: 'August 22, 2026',
    sections: [
      {
        heading: 'Agreement',
        body: `By using ${site}, you agree to these terms. If you don’t agree, don’t use the service.`,
      },
      {
        heading: 'The service',
        body: `${site} provides tools to find high-view videos, overlay milestone badges, and export or push thumbnails. Features may change as we improve the product.`,
      },
      {
        heading: 'Your responsibilities',
        body: 'You must have rights to the channels and videos you process. You’re responsible for complying with YouTube’s terms and applicable law. Don’t abuse the API, reverse-engineer the service, or interfere with other users.',
      },
      {
        heading: 'Accounts & access',
        body: 'You’re responsible for activity under your account. We may suspend access for abuse, non-payment, or risk to the service.',
      },
      {
        heading: 'Payments',
        body: 'Paid plans are billed through our payment providers. Fees are described on the pricing page. Unless required by law, fees are non-refundable once access is granted.',
      },
      {
        heading: 'Disclaimer',
        body: 'The service is provided “as is.” We don’t guarantee uninterrupted uptime, YouTube API availability, or specific results from badges or exports.',
      },
      {
        heading: 'Limitation of liability',
        body: 'To the fullest extent allowed by law, we aren’t liable for indirect, incidental, or consequential damages arising from your use of the service.',
      },
      {
        heading: 'Contact',
        body: 'Questions about these terms:',
        email: contact,
      },
    ],
  },
}
