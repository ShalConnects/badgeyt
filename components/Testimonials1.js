const testimonials = [
  {
    name: 'Sarah Johnson',
    role: 'Frontend Developer',
    company: 'TechCorp',
    content: 'This boilerplate saved me weeks of development time. The authentication and payment integration work flawlessly.',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face'
  },
  {
    name: 'Mike Chen',
    role: 'Full Stack Developer',
    company: 'StartupXYZ',
    content: 'The code quality is exceptional. Everything is well-documented and follows best practices.',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face'
  },
  {
    name: 'Emily Rodriguez',
    role: 'Product Manager',
    company: 'InnovateLab',
    content: 'We launched our MVP in record time thanks to this boilerplate. Highly recommended!',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face'
  }
]

export default function Testimonials1() {
  return (
    <section className="py-20 px-4">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            What developers are saying
          </h2>
          <p className="text-xl text-muted-foreground">
            Join thousands of developers who have built amazing apps with our boilerplate
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="bg-background border rounded-lg p-6">
              <div className="flex items-center mb-4">
                <img 
                  src={testimonial.avatar} 
                  alt={testimonial.name}
                  className="w-12 h-12 rounded-full mr-4"
                />
                <div>
                  <div className="font-semibold">{testimonial.name}</div>
                  <div className="text-sm text-muted-foreground">
                    {testimonial.role} at {testimonial.company}
                  </div>
                </div>
              </div>
              <p className="text-muted-foreground">"{testimonial.content}"</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
