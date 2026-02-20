const Methodology = () => {
  const steps = [
    {
      icon: '📋',
      title: 'Requirement Analysis',
      description: 'Analyze product requirements and identify testable scenarios',
    },
    {
      icon: '📊',
      title: 'Test Planning',
      description: 'Create comprehensive test plans and test cases',
    },
    {
      icon: '🧪',
      title: 'Execution',
      description: 'Execute tests manually and automated scripts',
    },
    {
      icon: '🐛',
      title: 'Bug Reporting',
      description: 'Document and track bugs until resolution',
    },
  ]

  return (
    <section className="py-20 px-4 bg-slate-50">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-2 rounded-full bg-primary-50 text-primary-700 text-sm font-semibold mb-4">
            Process
          </span>
          <h2 className="text-4xl sm:text-5xl font-bold text-slate-900 mb-4">
            How I Ensure Quality
          </h2>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto">
            A systematic approach to delivering bug-free software
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {steps.map((step, index) => (
            <div
              key={index}
              className="relative p-8 rounded-xl bg-slate-50 hover:bg-primary-50 hover:shadow-md transition-all group"
            >
              <div className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-sm font-bold text-primary-600">
                {index + 1}
              </div>
              <span className="text-5xl mb-4 block group-hover:scale-110 transition-transform">
                {step.icon}
              </span>
              <h3 className="text-xl font-bold text-slate-900 mb-3">
                {step.title}
              </h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Methodology
