/** Marketing + shell copy — Hero / Features / CTA / FAQ / Pricing / Tool */

import { appConfig } from '@/config/app'
import { FREE_PNG_LIFETIME } from '@/config/plans'
import { EXPORT_ZIP_MAX } from '@/libs/badges'

export const marketing = {
  tool: {
    title: 'Milestone badges',
    subtitle: 'Scan a channel, stamp the badge, then export PNGs or push to YouTube.',
  },
  hero: {
    title: 'Badge your milestones in minutes,',
    highlight: 'not hours',
    ctaHref: '/tool',
    ctaLabel: 'Scan your channel',
    secondaryHref: '#how-it-works',
    secondaryLabel: 'How it works',
    proofCount: '2,400+',
    proofLabel: 'creators stamp faster',
    urgency: `${FREE_PNG_LIFETIME} free PNGs · Upgrade for ZIP & push`,
  },
  features: {
    id: 'how-it-works',
    title: 'From channel to badged thumbnail',
    subtitle: 'Scan a channel, stamp the milestone, export or push to YouTube.',
    items: [
      {
        title: 'Scan',
        description: 'Paste a channel or @handle. Keep videos above your view floor.',
      },
      {
        title: 'Stamp',
        description: 'Corner tag, big number, ribbon seal, or lower bar — built for tiny thumbs.',
      },
      {
        title: 'Export',
        description: 'Download PNGs or a ZIP, or push to owned YouTube videos.',
      },
    ],
  },
  cta: {
    title: 'Ready to badge your hits?',
    subtitle: 'Set a view floor, stamp the milestone, export or push to YouTube.',
    ctaHref: '/tool',
    ctaLabel: 'Scan your channel',
    note: `Free: ${FREE_PNG_LIFETIME} PNGs lifetime · Pro: ZIP + push`,
  },
  faq: {
    title: 'Questions',
    subtitle: 'Straight answers about milestone badges.',
  },
  pricing: {
    title: 'Price it like a tool, not a course',
    subtitle: 'Start free on real channels. Upgrade when you batch exports or push to YouTube.',
    note: 'Push uses Google sign-in for videos you own. Cancel anytime. Cloud project saves are Pro.',
    plans: [
      {
        key: 'starter',
        name: 'Free',
        price: '$0',
        period: '',
        description: 'Prove the workflow on your channel',
        features: [
          'Scan any public channel',
          'Milestone badges',
          'Live preview on real thumbs',
          `${FREE_PNG_LIFETIME} PNG exports (lifetime)`,
        ],
        cta: 'Start free',
        popular: false,
      },
      {
        key: 'pro',
        name: 'Pro',
        price: '$9',
        period: '/mo',
        description: 'For creators who stamp every hit',
        features: [
          'Everything in Free',
          'Unlimited PNG exports',
          `Batch ZIP (up to ${EXPORT_ZIP_MAX} videos)`,
          'Push badges to YouTube',
          'Cloud saved projects',
        ],
        cta: 'Get Pro',
        popular: true,
      },
    ],
  },
  faqs: [
    {
      question: 'Does this change my YouTube thumbnails automatically?',
      answer:
        'You can download PNGs / ZIP for Studio, or sign in with Google and push badges to videos you own (up to 20 per push).',
    },
    {
      question: 'How do you find high-view videos?',
      answer:
        'We resolve your channel with the YouTube Data API, scan uploads, and keep videos above the view floor you set.',
    },
    {
      question: 'Will the badge text match my real views?',
      answer:
        'Yes. Milestone copy comes from each video’s view count (e.g. 100K, 500K, 1 MILLION).',
    },
    {
      question: 'What do I need to get started?',
      answer:
        'Open the tool and paste a public channel URL or @handle. No account needed to preview. Sign in to export PNGs. Push needs Google sign-in.',
    },
    {
      question: `Why does ${appConfig.name} ask for Google access?`,
      answer:
        'To list videos on the YouTube channel you sign in with, and optionally upload a new thumbnail to videos you own. We don’t use Google data for ads.',
    },
  ],
}
