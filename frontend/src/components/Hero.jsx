const Hero = () => {
  return (
    <section id="home" className="min-h-screen flex items-center justify-center pt-16 px-4">
      <div className="max-w-4xl mx-auto text-center">
        <div className="mb-8">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 text-sm font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Quality Assurance at PT. Zegen Solusi Mandiri
          </span>
        </div>

        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-slate-900 dark:text-white mb-6 text-balance">
          Hi, I'm{' '}
          <span className="bg-gradient-to-r from-primary-500 to-emerald-500 bg-clip-text text-transparent">
            Muhammad Dani Haikal
          </span>
        </h1>

        <p className="text-xl sm:text-2xl text-slate-600 dark:text-slate-300 mb-4 font-medium text-balance">
          Quality Assurance
        </p>

        <p className="text-lg text-slate-500 dark:text-slate-400 mb-12 max-w-2xl mx-auto text-balance leading-relaxed">
          Transforming bugs into features through precision testing. I believe every great product
          deserves exceptional quality. Let's build something extraordinary together.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a
            href="#projects"
            className="inline-flex items-center justify-center px-8 py-4 rounded-3xl bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold hover:shadow-lg hover:shadow-primary-500/25 hover:-translate-y-1 transition-all"
          >
            View My Work
          </a>
          <a
            href="#skills"
            className="inline-flex items-center justify-center px-8 py-4 rounded-3xl border-2 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold hover:border-primary-300 hover:bg-primary-50 dark:hover:bg-slate-800 transition-all"
          >
            My Skills
          </a>
        </div>
      </div>
    </section>
  )
}

export default Hero
