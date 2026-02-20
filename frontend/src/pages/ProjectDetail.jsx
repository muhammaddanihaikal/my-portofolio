import { useParams, Link, useNavigate } from 'react-router-dom'
import { projects as defaultProjects } from '../data/dummyData'
import { projectsApi } from '../services/api'
import { useEffect, useState } from 'react'

const ProjectDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [project, setProject] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [id])

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const data = await projectsApi.getById(id)
        setProject(data)
      } catch (error) {
        console.error('Error fetching project:', error)
        setProject(defaultProjects.find((p) => p.id === id) || null)
      } finally {
        setLoading(false)
      }
    }

    if (id) {
      fetchProject()
    }
  }, [id])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-slate-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-slate-600 dark:text-slate-400">Loading...</p>
        </div>
      </div>
    )
  }

  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-slate-900">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">Project not found</h1>
          <Link to="/" className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300">Back to Home</Link>
        </div>
      </div>
    )
  }

  const allImages = project.images || []

  // Render blocks if available, otherwise use legacy format
  const useBlocks = project.blocks && project.blocks.length > 0

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header Section */}
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-all font-medium mb-8"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>

        {/* Title & Tech Stack */}
        <div className="mb-16">
          <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 dark:text-white mb-4">{project.title}</h1>
          <p className="text-lg text-slate-600 dark:text-slate-300 leading-relaxed mb-6 whitespace-pre-wrap">{project.description}</p>

          <div className="flex flex-wrap gap-2">
            {project.techStack.map((tech) => (
              <span
                key={tech}
                className="px-4 py-2 rounded-2xl bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 font-medium"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        {/* Content Blocks / Legacy Format */}
        {useBlocks ? (
          <div className="space-y-8">
            {project.blocks.map((block, index) => {
              if (block.type === 'text') {
                return (
                  <p key={block.id} className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    {block.content}
                  </p>
                )
              }
              if (block.type === 'image-single') {
                return (
                  <div key={block.id} className="rounded-3xl border border-slate-100 dark:border-slate-700 overflow-hidden">
                    <img src={block.content} alt={`${project.title} ${index}`} className="w-full h-96 object-cover" />
                  </div>
                )
              }
              if (block.type === 'image-grid-start') {
                const nextBlock = project.blocks[index + 1]
                return (
                  <div key={block.id} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-3xl border border-slate-100 dark:border-slate-700 overflow-hidden">
                      <img src={block.content} alt={`${project.title} grid 1`} className="w-full h-64 object-cover" />
                    </div>
                    {nextBlock?.type === 'image-grid-end' && nextBlock.content && (
                      <div className="rounded-3xl border border-slate-100 dark:border-slate-700 overflow-hidden">
                        <img src={nextBlock.content} alt={`${project.title} grid 2`} className="w-full h-64 object-cover" />
                      </div>
                    )}
                  </div>
                )
              }
              if (block.type === 'image-grid-end') {
                return null // Rendered with image-grid-start
              }
              return null
            })}
          </div>
        ) : (
          /* Legacy Format */
          <div className="space-y-8">
            {allImages.length > 0 && (
              <>
                <div className="rounded-3xl border border-slate-100 dark:border-slate-700 overflow-hidden">
                  <img src={allImages[0]} alt={`${project.title} hero`} className="w-full h-96 object-cover" />
                </div>
                {allImages.length > 1 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {allImages.slice(1).map((img, index) => (
                      <div key={index} className="rounded-3xl border border-slate-100 dark:border-slate-700 overflow-hidden">
                        <img src={img} alt={`${project.title} detail ${index + 1}`} className="w-full h-64 object-cover" />
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Final CTA - GitHub Button */}
        <div className="flex justify-center mt-16">
          {project.githubLink && (
            <a
              href={project.githubLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-3xl bg-slate-900 dark:bg-slate-700 text-white font-semibold hover:bg-slate-800 dark:hover:bg-slate-600 transition-all"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
              </svg>
              View on GitHub
            </a>
          )}
        </div>
      </div>
    </div>
  )
}

export default ProjectDetail
