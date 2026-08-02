const testimonials = [
  {
    name: 'Jennifer Martinez',
    role: 'Product Owner',
    company: 'AgileSoft',
    content: 'This boilerplate accelerated our development by 3x. The team was productive from day one.',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face'
  },
  {
    name: 'Robert Taylor',
    role: 'Senior Engineer',
    company: 'NextGen Solutions',
    content: 'The code quality and documentation are outstanding. It\'s like having a senior developer on the team.',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face'
  },
  {
    name: 'Amanda Foster',
    role: 'Tech Lead',
    company: 'Digital Ventures',
    content: 'We built our entire MVP using this boilerplate. The Stripe integration saved us weeks of work.',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face'
  }
]

export default function Testimonials11() {
  return (
    <section className="py-20 px-4">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Success stories from our community
          </h2>
          <p className="text-xl text-muted-foreground">
            See how developers are building amazing applications
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="bg-background border rounded-lg p-8 hover:shadow-lg transition-shadow">
              <div className="flex items-center mb-6">
                <img 
                  src={testimonial.avatar} 
                  alt={testimonial.name}
                  className="w-16 h-16 rounded-full mr-4"
                />
                <div>
                  <div className="font-semibold text-lg">{testimonial.name}</div>
                  <div className="text-muted-foreground">
                    {testimonial.role} at {testimonial.company}
                  </div>
                </div>
              </div>
              <p className="text-lg leading-relaxed">"{testimonial.content}"</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
