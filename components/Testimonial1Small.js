export default function Testimonial1Small({ 
  name = 'John Doe', 
  role = 'Developer', 
  company = 'TechCorp',
  content = 'Amazing boilerplate!',
  className = ''
}) {
  return (
    <div className={`bg-background border rounded-lg p-4 ${className}`}>
      <p className="text-muted-foreground mb-3">"{content}"</p>
      <div className="flex items-center">
        <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-semibold mr-3">
          {name.charAt(0)}
        </div>
        <div>
          <div className="font-semibold text-sm">{name}</div>
          <div className="text-xs text-muted-foreground">
            {role} at {company}
          </div>
        </div>
      </div>
    </div>
  )
}
