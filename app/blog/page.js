export default function Blog() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Blog</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <article className="border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-2">Getting Started with Next.js</h2>
          <p className="text-muted-foreground mb-4">Learn the basics of Next.js development</p>
          <span className="text-sm text-muted-foreground">Published on Jan 1, 2024</span>
        </article>
        <article className="border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-2">Building Modern Web Apps</h2>
          <p className="text-muted-foreground mb-4">Best practices for modern web development</p>
          <span className="text-sm text-muted-foreground">Published on Jan 2, 2024</span>
        </article>
        <article className="border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-2">Authentication Made Easy</h2>
          <p className="text-muted-foreground mb-4">Implementing secure authentication</p>
          <span className="text-sm text-muted-foreground">Published on Jan 3, 2024</span>
        </article>
      </div>
    </div>
  )
}
