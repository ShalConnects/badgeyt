'use client'

import { useState } from 'react'
import BetterIcon from './BetterIcon'

const features = [
  {
    title: 'Authentication & Authorization',
    description: 'Built-in NextAuth.js integration with multiple providers, session management, and role-based access control.',
    icon: 'shield'
  },
  {
    title: 'Payment Processing',
    description: 'Stripe integration for subscriptions, one-time payments, and webhook handling for automated billing.',
    icon: 'credit-card'
  },
  {
    title: 'Database & ORM',
    description: 'MongoDB with Mongoose for data modeling, validation, and efficient database operations.',
    icon: 'database'
  },
  {
    title: 'Email Services',
    description: 'Resend integration for transactional emails, notifications, and marketing campaigns.',
    icon: 'mail'
  },
  {
    title: 'Modern UI Components',
    description: 'Pre-built components with Tailwind CSS, responsive design, and accessibility features.',
    icon: 'palette'
  },
  {
    title: 'SEO & Performance',
    description: 'Optimized for search engines with sitemap generation, meta tags, and performance monitoring.',
    icon: 'zap'
  }
]

export default function FeaturesAccordion() {
  const [openIndex, setOpenIndex] = useState(0)

  return (
    <section className="py-20 px-4">
      <div className="container mx-auto max-w-4xl">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Powerful Features
          </h2>
          <p className="text-xl text-muted-foreground">
            Everything you need to build modern web applications
          </p>
        </div>
        
        <div className="space-y-4">
          {features.map((feature, index) => (
            <div key={index} className="border rounded-lg">
              <button
                onClick={() => setOpenIndex(openIndex === index ? -1 : index)}
                className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center space-x-4">
                  <BetterIcon name={feature.icon} className="w-6 h-6 text-primary" />
                  <span className="font-semibold">{feature.title}</span>
                </div>
                <svg 
                  className={`w-5 h-5 transition-transform ${openIndex === index ? 'rotate-180' : ''}`}
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              
              {openIndex === index && (
                <div className="px-6 pb-4">
                  <p className="text-muted-foreground">{feature.description}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
