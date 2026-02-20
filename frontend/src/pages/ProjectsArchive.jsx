import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { projects as defaultProjects } from '../data/dummyData'
import { projectsApi } from '../services/api'
import Navbar from '../components/Navbar'
import ProjectCard from '../components/ProjectCard'
import Footer from '../components/Footer'

const ProjectsArchive = () => {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const data = await projectsApi.getAll()
        if (data && data.length > 0) {
          setProjects(data)
        } else {
          setProjects(defaultProjects)
        }
      } catch (error) {
        console.error('Error fetching projects:', error)
        setProjects(defaultProjects)
      } finally {
        setLoading(false)
      }
    }

    fetchProjects()
  }, [])

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900">
      <Navbar />

      <div className="pt-24 pb-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="mb-12">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-all font-medium"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Home
            </Link>
          </div>

          <div className="mb-12">
            <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 dark:text-white mb-4">
              All Projects
            </h1>
            <p className="text-lg text-slate-500 dark:text-slate-400 max-w-2xl">
              Browse through my complete collection of quality assurance projects and testing automation work
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}

export default ProjectsArchive
