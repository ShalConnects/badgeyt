export default function TestimonialRating({ 
  name = 'Alex Thompson',
  role = 'Senior Developer',
  company = 'TechCorp',
  content = 'This boilerplate is absolutely fantastic!',
  rating = 5,
  avatar = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80&h=80&fit=crop&crop=face',
  className = ''
}) {
  return (
    <div className={`bg-background border rounded-lg p-6 ${className}`}>
      <div className="flex items-center mb-4">
        <img 
          src={avatar} 
          alt={name}
          className="w-12 h-12 rounded-full mr-4"
        />
        <div>
          <div className="font-semibold">{name}</div>
          <div className="text-sm text-muted-foreground">
            {role} at {company}
          </div>
        </div>
      </div>
      
      <div className="flex items-center mb-3">
        {[...Array(5)].map((_, i) => (
          <svg 
            key={i} 
            className={`w-5 h-5 ${i < rating ? 'text-yellow-400' : 'text-gray-300'}`} 
            fill="currentColor" 
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
        <span className="ml-2 text-sm text-muted-foreground">{rating}/5</span>
      </div>
      
      <p className="text-muted-foreground">"{content}"</p>
    </div>
  )
}
