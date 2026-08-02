import Hero from '@/components/Hero'
import FeaturesGrid from '@/components/FeaturesGrid'
import Pricing from '@/components/Pricing'
import FAQ from '@/components/FAQ'
import CTA from '@/components/CTA'

export default function Home() {
  return (
    <>
      <Hero />
      <FeaturesGrid />
      <Pricing />
      <div className="border-t border-border" aria-hidden="true" />
      <FAQ />
      <CTA />
    </>
  )
}
