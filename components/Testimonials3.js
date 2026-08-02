const testimonials = [
  {
    name: 'Alex Thompson',
    role: 'CTO',
    company: 'DataFlow Inc',
    content: 'The authentication system is rock solid. We deployed to production with confidence.',
    rating: 5
  },
  {
    name: 'Lisa Wang',
    role: 'Lead Developer',
    company: 'CloudTech',
    content: 'Stripe integration was seamless. We had payments working in under an hour.',
    rating: 5
  },
  {
    name: 'David Kim',
    role: 'Senior Developer',
    company: 'ScaleUp',
    content: 'The component library is comprehensive and well-designed. Perfect for rapid prototyping.',
    rating: 5
  }
]

export default function Testimonials3() {
  return (
    <section className="py-20 px-4 bg-muted/30">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Trusted by developers worldwide
          </h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="text-center">
              <div className="flex justify-center mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <svg key={i} className="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <p className="text-lg mb-4">"{testimonial.content}"</p>
              <div className="font-semibold">{testimonial.name}</div>
              <div className="text-sm text-muted-foreground">
                {testimonial.role} at {testimonial.company}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
