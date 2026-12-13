import Section from './Section'
import DemoVideo from './DemoVideo'
import { appConfig } from '@/config/app'
import { marketing } from '@/config/marketing'

const { features } = marketing

export default function FeaturesGrid() {
  return (
    <Section id={features.id}>
      <div className="max-w-4xl">
        <h2 className="whitespace-nowrap text-[clamp(1.05rem,3.4vw,3rem)] font-extrabold tracking-tight">
          {features.title}
        </h2>
        <p className="mt-4 max-w-xl text-base text-muted-foreground sm:text-lg">
          {features.subtitle}
        </p>
      </div>

      <div className="mx-auto mt-8 max-w-4xl sm:mt-10">
        <DemoVideo
          src={appConfig.brand.demoVideo}
          poster={appConfig.brand.demoPoster}
          label="Screen recording: connect a channel, pick a milestone, preview, approve and push"
        />
      </div>

      <div className="mt-8 grid gap-8 sm:mt-10 sm:gap-10 md:grid-cols-3">
        {features.items.map((item) => (
          <div key={item.title}>
            <h3 className="text-xl font-bold tracking-tight">{item.title}</h3>
            <p className="mt-3 text-muted-foreground">{item.description}</p>
          </div>
        ))}
      </div>
    </Section>
  )
}
