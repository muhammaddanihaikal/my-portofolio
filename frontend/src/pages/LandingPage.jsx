import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { projects as defaultProjects } from '../data/dummyData'
import { projectsApi, skillsApi } from '../services/api'
import Navbar from '../components/Navbar'
import Hero from '../components/Hero'
import Skills from '../components/Skills'
import Experience from '../components/Experience'
import ProjectCard from '../components/ProjectCard'
import Contact from '../components/Contact'
import Footer from '../components/Footer'
import { useNavigate } from 'react-router-dom'

const LandingPage = () => {
  const navigate = useNavigate()
  const [projects, setProjects] = useState([])
  const [skills, setSkills] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [projectsData, skillsData] = await Promise.all([
          projectsApi.getAll().catch(() => null),
          skillsApi.getAll().catch(() => null),
        ])

        if (projectsData && projectsData.length > 0) {
          setProjects(projectsData)
        } else {
          setProjects(defaultProjects)
        }

        if (skillsData && skillsData.length > 0) {
          setSkills(skillsData)
        }

        setLoading(false)
      } catch (error) {
        console.error('Error fetching data:', error)
        setProjects(defaultProjects)
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const featuredProjects = projects.slice(0, 3)

  const handleShowMoreProjects = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    navigate('/projects')
  }

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900">
      <Navbar />

      <Hero />

      <section id="projects" className="py-24 px-4 bg-slate-50 dark:bg-slate-800">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-2 rounded-full bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400 text-sm font-semibold mb-4">
              Portfolio
            </span>
            <h2 className="text-4xl sm:text-5xl font-bold text-slate-900 dark:text-white mb-4">
              Featured Projects
            </h2>
            <p className="text-lg text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
              A selection of my recent work in quality assurance and testing automation
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>

          <div className="flex justify-center items-center mt-12">
            <button
              onClick={handleShowMoreProjects}
              className="inline-flex items-center gap-2 px-8 py-4 rounded-3xl bg-slate-900 dark:bg-slate-700 text-white font-semibold hover:bg-slate-800 dark:hover:bg-slate-600 hover:shadow-lg transition-all"
            >
              Show More Projects
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </button>
          </div>
        </div>
      </section>

      <Skills skills={skills.length > 0 ? skills : undefined} />

      <Experience />

      <Contact />

      <Footer />
    </div>
  )
}

export default LandingPage
