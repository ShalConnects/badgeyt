import BetterIcon from './BetterIcon'

const features = [
  {
    icon: 'check-circle',
    title: 'Production Ready',
    description: 'Battle-tested components and patterns used in production applications'
  },
  {
    icon: 'clock',
    title: 'Save Time',
    description: 'Get started in minutes instead of hours with pre-built functionality'
  },
  {
    icon: 'users',
    title: 'Team Friendly',
    description: 'Well-documented code that your team can easily understand and extend'
  },
  {
    icon: 'trending-up',
    title: 'Scalable',
    description: 'Architecture designed to grow with your application needs'
  },
  {
    icon: 'shield',
    title: 'Secure',
    description: 'Security best practices implemented from the ground up'
  },
  {
    icon: 'zap',
    title: 'Fast',
    description: 'Optimized for performance with modern web standards'
  }
]

export default function FeaturesListicle() {
  return (
    <section className="py-20 px-4 bg-muted/30">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Why Choose Our Boilerplate?
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Built by developers, for developers. Here's what makes us different.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div key={index} className="flex items-start space-x-4">
              <div className="flex-shrink-0">
                <BetterIcon name={feature.icon} className="w-8 h-8 text-primary" />
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
