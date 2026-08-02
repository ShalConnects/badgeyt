'use client'

import { useState } from 'react'
import Section from './Section'
import { marketing } from '@/config/marketing'

const { faq, faqs } = marketing

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(0)

  return (
    <Section id="faq" muted>
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="display-title">{faq.title}</h2>
        <p className="mt-3 text-base text-muted-foreground sm:text-lg">{faq.subtitle}</p>
      </div>

      <div className="mx-auto mt-10 max-w-4xl sm:mt-14">
        {faqs.map((item, index) => {
          const open = openIndex === index
          return (
            <div key={item.question} className="border-t border-border last:border-b">
              <button
                type="button"
                onClick={() => setOpenIndex(open ? -1 : index)}
                className="flex w-full items-start justify-between gap-6 py-5 text-left"
                aria-expanded={open}
              >
                <span className="font-semibold tracking-tight">{item.question}</span>
                <span className="text-2xl leading-none text-primary" aria-hidden>
                  {open ? '−' : '+'}
                </span>
              </button>
              {open && (
                <p className="max-w-2xl pb-5 text-muted-foreground">{item.answer}</p>
              )}
            </div>
          )
        })}
      </div>
    </Section>
  )
}
