const testimonials = [
  {
    name: 'Sarah Wilson',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=60&h=60&fit=crop&crop=face'
  },
  {
    name: 'Mike Johnson',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=60&h=60&fit=crop&crop=face'
  },
  {
    name: 'Emily Davis',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=60&h=60&fit=crop&crop=face'
  },
  {
    name: 'David Brown',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&h=60&fit=crop&crop=face'
  },
  {
    name: 'Lisa Garcia',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=60&h=60&fit=crop&crop=face'
  }
]

export default function TestimonialsAvatars() {
  return (
    <section className="py-20 px-4">
      <div className="container mx-auto text-center">
        <h2 className="text-3xl font-bold mb-4">
          Join thousands of happy developers
        </h2>
        <p className="text-xl text-muted-foreground mb-8">
          Trusted by developers worldwide
        </p>
        
        <div className="flex justify-center items-center space-x-4 mb-8">
          {testimonials.map((testimonial, index) => (
            <img
              key={index}
              src={testimonial.avatar}
              alt={testimonial.name}
              className="w-12 h-12 rounded-full border-2 border-background hover:scale-110 transition-transform"
              style={{ marginLeft: index > 0 ? '-8px' : '0' }}
            />
          ))}
          <div className="ml-4 text-left">
            <div className="font-semibold">5,000+ developers</div>
            <div className="text-sm text-muted-foreground">and counting</div>
          </div>
        </div>
        
        <div className="flex justify-center items-center space-x-8 text-muted-foreground">
          <div className="text-center">
            <div className="text-2xl font-bold text-foreground">99%</div>
            <div className="text-sm">Satisfaction Rate</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-foreground">4.9/5</div>
            <div className="text-sm">Average Rating</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-foreground">24/7</div>
            <div className="text-sm">Support</div>
          </div>
        </div>
      </div>
    </section>
  )
}
