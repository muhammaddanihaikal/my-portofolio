import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { projects as defaultProjects } from '../data/dummyData'
import { projectsApi } from '../services/api'
import DashboardLayout from '../components/DashboardLayout'

const ProjectEditor = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEditMode = !!id

  const [projectList, setProjectList] = useState([])
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    techStack: '',
    githubLink: '',
    thumbnail: '',
    blocks: [
      { id: Date.now(), type: 'text', content: '' }
    ]
  })
  const [isDirty, setIsDirty] = useState(false)
  const [activeBlockId, setActiveBlockId] = useState(null)
  const [selectionRange, setSelectionRange] = useState({ start: 0, end: 0 })
  const [previewBlocks, setPreviewBlocks] = useState({})

  // Undo/Redo history per block
  const [history, setHistory] = useState({})
  const [historyIndex, setHistoryIndex] = useState({})

  // Debounce timer per block for efficient history saving
  const debounceTimers = useRef({})
  const lastSavedContent = useRef({})

  // Thumbnail upload ref
  const thumbnailInputRef = useRef(null)

  // Alert state
  const [alert, setAlert] = useState({ show: false, type: 'success', message: '' })

  // Load existing project data in edit mode
  useEffect(() => {
    const fetchProject = async () => {
      if (isEditMode && id) {
        try {
          setLoading(true)
          const project = await projectsApi.getById(id)
          if (project) {
            const blocks = project.blocks || [
              { id: 1, type: 'text', content: project.description },
              { id: 2, type: 'image-single', content: project.images?.[0] || '' },
              ...(project.images?.slice(1).map((img, i) => ({
                id: i + 3,
                type: i % 2 === 0 ? 'image-grid-start' : 'image-grid-end',
                content: img
              })) || [])
            ]
            setFormData({
              title: project.title,
              description: project.description,
              techStack: Array.isArray(project.techStack) ? project.techStack.join(', ') : project.techStack,
              githubLink: project.githubLink || '',
              thumbnail: project.thumbnail || '',
              blocks: blocks.length > 0 ? blocks : [{ id: Date.now(), type: 'text', content: '' }]
            })
          }
        } catch (error) {
          console.error('Error fetching project:', error)
          setAlert({ show: true, type: 'error', message: 'Failed to load project. Using default values.' })
          // Set default form data
          setFormData({
            title: '',
            description: '',
            techStack: '',
            githubLink: '',
            thumbnail: '',
            blocks: [{ id: Date.now(), type: 'text', content: '' }]
          })
        } finally {
          setLoading(false)
        }
      }
    }

    fetchProject()
  }, [isEditMode, id])

  const addBlock = (type) => {
    const newBlock = {
      id: Date.now(),
      type,
      content: ''
    }
    setFormData({
      ...formData,
      blocks: [...formData.blocks, newBlock]
    })
    setIsDirty(true)
  }

  const addGridBlocks = () => {
    const baseId = Date.now()
    const newBlocks = [
      { id: baseId, type: 'image-grid-start', content: '' },
      { id: baseId + 1, type: 'image-grid-end', content: '' }
    ]
    setFormData({
      ...formData,
      blocks: [...formData.blocks, ...newBlocks]
    })
    setIsDirty(true)
  }

  const getGridEndBlock = (startBlockId, blocks) => {
    return blocks.find(b => b.id === startBlockId + 1 && b.type === 'image-grid-end')
  }

  const updateBlock = (id, content, skipHistory = false) => {
    const block = formData.blocks.find(b => b.id === id)
    const oldContent = block?.content || ''
    
    setFormData({
      ...formData,
      blocks: formData.blocks.map(block =>
        block.id === id ? { ...block, content } : block
      )
    })
    setIsDirty(true)
    
    // Skip history for initial content or if explicitly told to skip
    if (skipHistory || oldContent === content) return
    
    // Clear existing timer for this block
    if (debounceTimers.current[id]) {
      clearTimeout(debounceTimers.current[id])
    }
    
    // Debounce history saving - save after 500ms of no changes
    debounceTimers.current[id] = setTimeout(() => {
      // Get the content before this batch of changes
      const contentToSave = lastSavedContent.current[id] || oldContent
      
      setHistory(prev => {
        const blockHistory = prev[id] || []
        // Only save if content is different from last saved
        if (blockHistory[blockHistory.length - 1] === contentToSave) {
          return prev
        }
        // Keep only last 50 states
        const newHistory = [...blockHistory.slice(-49), contentToSave]
        return { ...prev, [id]: newHistory }
      })
      
      setHistoryIndex(prev => {
        const currentLength = (history[id]?.length || 0)
        return { ...prev, [id]: currentLength + 1 }
      })
      
      // Update last saved content
      lastSavedContent.current[id] = content
    }, 500)
  }

  // Save initial content when block is first focused
  const handleTextareaFocus = (blockId) => {
    setActiveBlockId(blockId)
    // Save current content as baseline for undo
    const block = formData.blocks.find(b => b.id === blockId)
    if (block && !lastSavedContent.current[blockId]) {
      lastSavedContent.current[blockId] = block.content
    }
  }

  const handleTextareaSelect = (e) => {
    if (activeBlockId) {
      setSelectionRange({
        start: e.target.selectionStart,
        end: e.target.selectionEnd
      })
    }
  }

  const handleKeyDown = (e, blockId) => {
    // Ctrl+Z for undo
    if (e.ctrlKey && e.key === 'z') {
      e.preventDefault()
      undo(blockId)
    }
    // Ctrl+Y or Ctrl+Shift+Z for redo
    if ((e.ctrlKey && e.key === 'y') || (e.ctrlKey && e.shiftKey && e.key === 'Z')) {
      e.preventDefault()
      redo(blockId)
    }
  }

  const undo = (blockId) => {
    const blockHistory = history[blockId] || []
    const currentIndex = historyIndex[blockId] || blockHistory.length
    
    if (currentIndex > 0 && blockHistory.length > 0) {
      const previousContent = blockHistory[currentIndex - 1]
      // Skip history when undoing
      updateBlock(blockId, previousContent, true)
      setHistoryIndex(prev => ({ ...prev, [blockId]: currentIndex - 1 }))
      // Update last saved content
      lastSavedContent.current[blockId] = previousContent
    }
  }

  const redo = (blockId) => {
    const blockHistory = history[blockId] || []
    const currentIndex = historyIndex[blockId] || blockHistory.length
    
    if (currentIndex < blockHistory.length) {
      const nextContent = blockHistory[currentIndex]
      // Skip history when redoing
      updateBlock(blockId, nextContent, true)
      setHistoryIndex(prev => ({ ...prev, [blockId]: currentIndex + 1 }))
      // Update last saved content
      lastSavedContent.current[blockId] = nextContent
    }
  }

  const applyFormat = (marker) => {
    if (!activeBlockId) return
    
    const block = formData.blocks.find(b => b.id === activeBlockId)
    if (!block) return
    
    const text = block.content
    const { start, end } = selectionRange
    const selectedText = text.substring(start, end)
    const before = text.substring(0, start)
    const after = text.substring(end)
    
    // Save current state to history before applying format
    setHistory(prev => {
      const blockHistory = prev[activeBlockId] || []
      const newHistory = [...blockHistory.slice(-49), text]
      return { ...prev, [activeBlockId]: newHistory }
    })
    setHistoryIndex(prev => ({
      ...prev,
      [activeBlockId]: (history[activeBlockId]?.length || 0) + 1
    }))
    
    let newContent
    let newStart, newEnd
    
    if (selectedText) {
      newContent = before + marker + selectedText + marker + after
      newStart = start + marker.length
      newEnd = end + marker.length
    } else {
      newContent = before + marker + marker + after
      newStart = start + marker.length
      newEnd = start + marker.length
    }
    
    updateBlock(activeBlockId, newContent, true)
    setSelectionRange({ start: newStart, end: newEnd })
    lastSavedContent.current[activeBlockId] = newContent
  }

  const insertAtCursor = (text) => {
    if (!activeBlockId) return
    
    const block = formData.blocks.find(b => b.id === activeBlockId)
    if (!block) return
    
    const { start, end } = selectionRange
    const currentValue = block.content
    
    // Save current state to history before inserting
    setHistory(prev => {
      const blockHistory = prev[activeBlockId] || []
      const newHistory = [...blockHistory.slice(-49), currentValue]
      return { ...prev, [activeBlockId]: newHistory }
    })
    setHistoryIndex(prev => ({
      ...prev,
      [activeBlockId]: (history[activeBlockId]?.length || 0) + 1
    }))
    
    const before = currentValue.substring(0, start)
    const after = currentValue.substring(end)
    
    const newContent = before + text + after
    const newCursorPos = start + text.length
    
    updateBlock(activeBlockId, newContent, true)
    setSelectionRange({ start: newCursorPos, end: newCursorPos })
    lastSavedContent.current[activeBlockId] = newContent
  }

  // Parse markdown-like syntax to styled HTML
  const renderFormattedText = (text) => {
    if (!text) return null
    
    // Split by newlines to handle paragraphs
    const lines = text.split('\n')
    
    return lines.map((line, lineIndex) => {
      let content = line
      
      // Handle quotes
      if (content.startsWith('> ')) {
        return (
          <blockquote key={lineIndex} className="border-l-4 border-primary-500 pl-4 my-2 italic text-slate-600 dark:text-slate-400">
            {renderInlineFormatting(content.substring(2))}
          </blockquote>
        )
      }
      
      // Handle bullet lists
      if (content.startsWith('- ')) {
        return (
          <div key={lineIndex} className="flex items-start gap-2 my-1">
            <span className="text-slate-400">•</span>
            <span>{renderInlineFormatting(content.substring(2))}</span>
          </div>
        )
      }
      
      // Handle numbered lists
      const numberedMatch = content.match(/^(\d+)\.\s/)
      if (numberedMatch) {
        return (
          <div key={lineIndex} className="flex items-start gap-2 my-1">
            <span className="text-slate-400 font-medium">{numberedMatch[1]}.</span>
            <span>{renderInlineFormatting(content.replace(/^\d+\.\s/, ''))}</span>
          </div>
        )
      }
      
      // Empty line
      if (content.trim() === '') {
        return <div key={lineIndex} className="h-4"></div>
      }
      
      // Regular paragraph
      return (
        <p key={lineIndex} className="my-2">
          {renderInlineFormatting(content)}
        </p>
      )
    })
  }

  // Render inline formatting (bold, italic, underline)
  const renderInlineFormatting = (text) => {
    if (!text) return text
    
    const parts = []
    let i = 0
    
    while (i < text.length) {
      // Check for bold (**text**)
      if (text[i] === '*' && text[i + 1] === '*') {
        const end = text.indexOf('**', i + 2)
        if (end !== -1) {
          parts.push(<strong key={i} className="font-bold">{renderInlineFormatting(text.substring(i + 2, end))}</strong>)
          i = end + 2
          continue
        }
      }
      
      // Check for bold (__text__)
      if (text[i] === '_' && text[i + 1] === '_') {
        const end = text.indexOf('__', i + 2)
        if (end !== -1) {
          parts.push(<strong key={i} className="font-bold">{renderInlineFormatting(text.substring(i + 2, end))}</strong>)
          i = end + 2
          continue
        }
      }
      
      // Check for italic (*text*) - but not **
      if (text[i] === '*' && (i === 0 || text[i - 1] !== '*')) {
        const end = text.indexOf('*', i + 1)
        if (end !== -1 && text[end + 1] !== '*') {
          parts.push(<em key={i} className="italic">{renderInlineFormatting(text.substring(i + 1, end))}</em>)
          i = end + 1
          continue
        }
      }
      
      // Check for underline (_text_) - but not __
      if (text[i] === '_' && (i === 0 || text[i - 1] !== '_')) {
        const end = text.indexOf('_', i + 1)
        if (end !== -1 && text[end + 1] !== '_') {
          parts.push(<span key={i} className="underline">{renderInlineFormatting(text.substring(i + 1, end))}</span>)
          i = end + 1
          continue
        }
      }
      
      // No match, take one character
      parts.push(text[i])
      i++
    }
    
    return parts
  }

  const removeBlock = (id) => {
    if (formData.blocks.length > 1) {
      setFormData({
        ...formData,
        blocks: formData.blocks.filter(block => block.id !== id)
      })
      setIsDirty(true)
    }
  }

  const moveBlock = (id, direction) => {
    const index = formData.blocks.findIndex(b => b.id === id)
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === formData.blocks.length - 1)
    ) {
      return
    }
    const newBlocks = [...formData.blocks]
    const newIndex = direction === 'up' ? index - 1 : index + 1
    ;[newBlocks[index], newBlocks[newIndex]] = [newBlocks[newIndex], newBlocks[index]]
    setFormData({ ...formData, blocks: newBlocks })
    setIsDirty(true)
  }

  const handleImageUpload = (blockId, file) => {
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        updateBlock(blockId, e.target.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const triggerFileInput = (blockId) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.onchange = (e) => {
      handleImageUpload(blockId, e.target.files[0])
    }
    input.click()
  }

  const handleThumbnailUpload = (file) => {
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        setFormData({ ...formData, thumbnail: e.target.result })
      }
      reader.readAsDataURL(file)
    }
  }

  const triggerThumbnailUpload = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.onchange = (e) => {
      handleThumbnailUpload(e.target.files[0])
    }
    input.click()
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Validation
    if (!formData.title.trim()) {
      setAlert({ show: true, type: 'error', message: 'Project title is required!' })
      setTimeout(() => setAlert({ show: false, type: 'success', message: '' }), 3000)
      return
    }

    if (!formData.techStack.trim()) {
      setAlert({ show: true, type: 'error', message: 'Tech stack is required!' })
      setTimeout(() => setAlert({ show: false, type: 'success', message: '' }), 3000)
      return
    }

    // Extract images from blocks
    const images = formData.blocks
      .filter(b => b.type.startsWith('image'))
      .map(b => b.content)
      .filter(url => url.trim())

    // Extract first text block as description
    const firstTextBlock = formData.blocks.find(b => b.type === 'text')
    const description = firstTextBlock?.content || ''

    const projectData = {
      title: formData.title,
      description,
      techStack: formData.techStack.split(',').map(t => t.trim()).filter(t => t),
      githubLink: formData.githubLink,
      images,
      blocks: formData.blocks,
      category: 'Automation',
      completedAt: new Date().toISOString(),
    }

    setLoading(true)

    try {
      if (isEditMode) {
        await projectsApi.update(id, projectData)
        setAlert({ show: true, type: 'success', message: 'Project updated successfully!' })
      } else {
        await projectsApi.create(projectData)
        setAlert({ show: true, type: 'success', message: 'Project created successfully!' })
      }

      // Show alert then navigate
      setTimeout(() => {
        setAlert({ show: false, type: 'success', message: '' })
        navigate('/dashboard/projects')
      }, 1500)
    } catch (error) {
      console.error('Error saving project:', error)
      setAlert({ show: true, type: 'error', message: error.message || 'Failed to save project' })
      setLoading(false)
    }
  }

  // Preview Component
  const PreviewContent = () => (
    <div className="space-y-8">
      {/* Title */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
          {formData.title || 'Project Title'}
        </h2>
        <div className="flex flex-wrap gap-2">
          {formData.techStack.split(',').filter(t => t.trim()).map((tech, i) => (
            <span
              key={i}
              className="px-3 py-1 rounded-full bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 text-xs font-medium"
            >
              {tech.trim() || 'Tech'}
            </span>
          ))}
        </div>
      </div>

      {/* Blocks Preview */}
      <div className="space-y-8">
        {formData.blocks.map((block, index) => {
          if (block.type === 'text') {
            return (
              <div key={block.id} className="text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
                {block.content ? (
                  renderFormattedText(block.content)
                ) : (
                  <span className="text-slate-400 italic">Enter text content...</span>
                )}
              </div>
            )
          }
          if (block.type === 'image-single') {
            return (
              <div key={block.id} className="rounded-3xl border border-slate-100 dark:border-slate-700 overflow-hidden">
                {block.content ? (
                  <img src={block.content} alt="Preview" className="w-full h-96 object-cover" />
                ) : (
                  <div className="w-full h-96 bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                    <span className="text-slate-400">Image URL</span>
                  </div>
                )}
              </div>
            )
          }
          if (block.type === 'image-grid-start') {
            const nextBlock = formData.blocks[index + 1]
            return (
              <div key={block.id} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-3xl border border-slate-100 dark:border-slate-700 overflow-hidden">
                  {block.content ? (
                    <img src={block.content} alt="Preview" className="w-full h-64 object-cover" />
                  ) : (
                    <div className="w-full h-64 bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                      <span className="text-slate-400">Image 1</span>
                    </div>
                  )}
                </div>
                <div className="rounded-3xl border border-slate-100 dark:border-slate-700 overflow-hidden">
                  {nextBlock?.type === 'image-grid-end' && nextBlock.content ? (
                    <img src={nextBlock.content} alt="Preview" className="w-full h-64 object-cover" />
                  ) : (
                    <div className="w-full h-64 bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                      <span className="text-slate-400">Image 2</span>
                    </div>
                  )}
                </div>
              </div>
            )
          }
          if (block.type === 'image-grid-end') {
            return null
          }
          return null
        })}
      </div>

      {/* GitHub Button Preview */}
      {formData.githubLink && (
        <div className="flex justify-center pt-8">
          <button className="inline-flex items-center gap-2 px-8 py-4 rounded-3xl bg-slate-900 dark:bg-slate-700 text-white font-semibold">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
            </svg>
            View on GitHub
          </button>
        </div>
      )}
    </div>
  )

  return (
    <DashboardLayout>
      <div className="p-8">
        {/* Alert Notification */}
        {alert.show && (
          <div className="fixed top-4 right-4 z-50 animate-pulse">
            <div className={`px-6 py-4 rounded-xl shadow-lg flex items-center gap-3 ${
              alert.type === 'success' 
                ? 'bg-green-500 text-white' 
                : 'bg-red-500 text-white'
            }`}>
              {alert.type === 'success' ? (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              )}
              <span className="font-medium">{alert.message}</span>
            </div>
          </div>
        )}
        
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <button
              type="button"
              onClick={() => navigate('/dashboard/projects')}
              className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div>
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                {isEditMode ? 'Edit Project' : 'Add New Project'}
              </h1>
              <p className="text-slate-500 dark:text-slate-400">
                {isEditMode ? 'Update project information and content' : 'Create a new project for your portfolio'}
              </p>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Left: Form Editor */}
            <div className="flex-1 space-y-6">
              {/* Basic Info Card */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Basic Information</h2>
                <div className="space-y-4">
                  {/* Thumbnail Upload */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Project Thumbnail</label>
                    <div className="flex items-center gap-4">
                      {formData.thumbnail ? (
                        <div className="relative w-40 h-24 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-600">
                          <img src={formData.thumbnail} alt="Thumbnail" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => setFormData({ ...formData, thumbnail: '' })}
                            className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                            title="Remove thumbnail"
                          >
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                      ) : (
                        <div 
                          onClick={triggerThumbnailUpload}
                          className="w-40 h-24 rounded-lg border-2 border-dashed border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 flex items-center justify-center cursor-pointer hover:border-primary-500 dark:hover:border-primary-400 transition-colors"
                        >
                          <div className="text-center">
                            <svg className="w-8 h-8 mx-auto text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <span className="text-xs text-slate-500 dark:text-slate-400 mt-1 block">Upload</span>
                          </div>
                        </div>
                      )}
                      <div className="flex-1">
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                          {formData.thumbnail ? 'Click "Upload" to change thumbnail' : 'Click the box to upload a thumbnail image'}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">
                          Recommended: 1200x630px or 16:9 aspect ratio
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Project Title</label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => { setFormData({ ...formData, title: e.target.value }); setIsDirty(true) }}
                      className="w-full px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="Enter project title"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Tech Stack (comma separated)</label>
                    <input
                      type="text"
                      value={formData.techStack}
                      onChange={(e) => { setFormData({ ...formData, techStack: e.target.value }); setIsDirty(true) }}
                      className="w-full px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="e.g., React, Node.js, MongoDB"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">GitHub Link</label>
                    <input
                      type="url"
                      value={formData.githubLink}
                      onChange={(e) => { setFormData({ ...formData, githubLink: e.target.value }); setIsDirty(true) }}
                      className="w-full px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="https://github.com/..."
                    />
                  </div>
                </div>
              </div>

              {/* Content Blocks Card */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">Content Blocks</h2>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => addBlock('text')}
                      className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
                      </svg>
                      + Text
                    </button>
                    <button
                      type="button"
                      onClick={() => addBlock('image-single')}
                      className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      + Image
                    </button>
                    <button
                      type="button"
                      onClick={addGridBlocks}
                      className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                      </svg>
                      + Grid
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  {formData.blocks.map((block, index) => {
                    // Handle Grid Start + End as single unit
                    if (block.type === 'image-grid-start') {
                      const gridEndBlock = getGridEndBlock(block.id, formData.blocks)
                      const gridEndIndex = formData.blocks.findIndex(b => b.id === gridEndBlock?.id)
                      return (
                        <div key={block.id} className="group relative bg-slate-50 dark:bg-slate-700/50 rounded-xl p-4 border border-slate-200 dark:border-slate-600">
                          {/* Block Header */}
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                                📐 Image Grid (2 columns)
                              </span>
                            </div>
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button
                                type="button"
                                onClick={() => {
                                  // Move both grid blocks up
                                  if (index > 0) {
                                    const newBlocks = formData.blocks.filter(b => b.id !== block.id && b.id !== gridEndBlock?.id)
                                    const insertIndex = index - 1
                                    newBlocks.splice(insertIndex, 0, block, gridEndBlock)
                                    setFormData({ ...formData, blocks: newBlocks })
                                    setIsDirty(true)
                                  }
                                }}
                                disabled={index === 0}
                                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                                </svg>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  // Move both grid blocks down
                                  if (gridEndIndex < formData.blocks.length - 1) {
                                    const newBlocks = formData.blocks.filter(b => b.id !== block.id && b.id !== gridEndBlock?.id)
                                    const insertIndex = gridEndIndex
                                    newBlocks.splice(insertIndex, 0, gridEndBlock, block)
                                    setFormData({ ...formData, blocks: newBlocks })
                                    setIsDirty(true)
                                  }
                                }}
                                disabled={gridEndIndex === formData.blocks.length - 1}
                                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  removeBlock(block.id)
                                  if (gridEndBlock) removeBlock(gridEndBlock.id)
                                }}
                                disabled={formData.blocks.length === 1}
                                className="p-1 text-slate-400 hover:text-red-600 dark:hover:text-red-400 disabled:opacity-30 disabled:cursor-not-allowed"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            </div>
                          </div>

                          {/* Grid Content - 2 columns */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {/* Left Image */}
                            <div className="space-y-2">
                              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Left Image</label>
                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  value={block.content && block.content.startsWith('data:image') ? '📁 Image uploaded' : block.content}
                                  disabled={block.content && block.content.startsWith('data:image')}
                                  onChange={(e) => updateBlock(block.id, e.target.value)}
                                  className="flex-1 px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs cursor-not-allowed"
                                  placeholder="URL or upload"
                                />
                                <button
                                  type="button"
                                  onClick={() => triggerFileInput(block.id)}
                                  className="px-3 py-1.5 rounded-lg bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 hover:bg-primary-200 dark:hover:bg-primary-900/50 transition-colors font-medium text-xs whitespace-nowrap"
                                >
                                  📁 Upload
                                </button>
                              </div>
                              {block.content && block.content.startsWith('data:image') && (
                                <div className="flex items-center gap-2 p-1.5 bg-slate-100 dark:bg-slate-700 rounded-lg">
                                  <img src={block.content} alt="Preview" className="w-12 h-12 object-cover rounded-lg" />
                                  <span className="text-xs text-slate-500 dark:text-slate-400">Uploaded</span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setFormData({
                                        ...formData,
                                        blocks: formData.blocks.map(b =>
                                          b.id === block.id ? { ...b, content: '' } : b
                                        )
                                      })
                                      setIsDirty(true)
                                    }}
                                    className="ml-auto p-0.5 text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 transition-colors"
                                  >
                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                  </button>
                                </div>
                              )}
                            </div>

                            {/* Right Image */}
                            <div className="space-y-2">
                              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">Right Image</label>
                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  value={gridEndBlock?.content && gridEndBlock.content.startsWith('data:image') ? '📁 Image uploaded' : (gridEndBlock?.content || '')}
                                  disabled={gridEndBlock?.content && gridEndBlock.content.startsWith('data:image')}
                                  onChange={(e) => gridEndBlock && updateBlock(gridEndBlock.id, e.target.value)}
                                  className="flex-1 px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs cursor-not-allowed"
                                  placeholder="URL or upload"
                                />
                                <button
                                  type="button"
                                  onClick={() => gridEndBlock && triggerFileInput(gridEndBlock.id)}
                                  className="px-3 py-1.5 rounded-lg bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 hover:bg-primary-200 dark:hover:bg-primary-900/50 transition-colors font-medium text-xs whitespace-nowrap"
                                >
                                  📁 Upload
                                </button>
                              </div>
                              {gridEndBlock?.content && gridEndBlock.content.startsWith('data:image') && (
                                <div className="flex items-center gap-2 p-1.5 bg-slate-100 dark:bg-slate-700 rounded-lg">
                                  <img src={gridEndBlock.content} alt="Preview" className="w-12 h-12 object-cover rounded-lg" />
                                  <span className="text-xs text-slate-500 dark:text-slate-400">Uploaded</span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setFormData({
                                        ...formData,
                                        blocks: formData.blocks.map(b =>
                                          b.id === gridEndBlock.id ? { ...b, content: '' } : b
                                        )
                                      })
                                      setIsDirty(true)
                                    }}
                                    className="ml-auto p-0.5 text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 transition-colors"
                                  >
                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )
                    }
                    
                    // Skip image-grid-end as it's rendered with image-grid-start
                    if (block.type === 'image-grid-end') return null
                    
                    // Render Text and Single Image blocks
                    return (
                      <div key={block.id} className="group relative bg-slate-50 dark:bg-slate-700/50 rounded-xl p-4 border border-slate-200 dark:border-slate-600">
                        {/* Block Header */}
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                              {block.type === 'text' && '📝 Text Block'}
                              {block.type === 'image-single' && '🖼️ Single Image'}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              type="button"
                              onClick={() => moveBlock(block.id, 'up')}
                              disabled={index === 0}
                              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                              </svg>
                            </button>
                            <button
                              type="button"
                              onClick={() => moveBlock(block.id, 'down')}
                              disabled={index === formData.blocks.length - 1}
                              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 disabled:opacity-30 disabled:cursor-not-allowed"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                              </svg>
                            </button>
                            <button
                              type="button"
                              onClick={() => removeBlock(block.id)}
                              disabled={formData.blocks.length === 1}
                              className="p-1 text-slate-400 hover:text-red-600 dark:hover:text-red-400 disabled:opacity-30 disabled:cursor-not-allowed"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </div>

                        {/* Block Content */}
                        {block.type === 'text' ? (
                          <div className="space-y-3">
                            {/* Text Formatting Toolbar */}
                            <div className="flex items-center gap-2 p-3 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-600 flex-wrap">
                              {/* Undo/Redo */}
                              <button
                                type="button"
                                onClick={() => undo(block.id)}
                                disabled={!history[block.id] || (historyIndex[block.id] || 0) <= 0}
                                className="px-3 py-1.5 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                                title="Undo (Ctrl+Z)"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                                </svg>
                              </button>
                              <button
                                type="button"
                                onClick={() => redo(block.id)}
                                disabled={!history[block.id] || (historyIndex[block.id] || 0) >= (history[block.id]?.length || 0)}
                                className="px-3 py-1.5 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                                title="Redo (Ctrl+Y)"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 10h-10a8 8 0 00-8 8v2M21 10l-6 6m6-6l-6-6" />
                                </svg>
                              </button>
                              <div className="w-px h-5 bg-slate-300 dark:bg-slate-600"></div>
                              <button
                                type="button"
                                onClick={() => applyFormat('**')}
                                className="px-3 py-1.5 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors font-semibold text-sm"
                                title="Bold (Ctrl+B)"
                              >
                                <span className="font-bold">B</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => applyFormat('*')}
                                className="px-3 py-1.5 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors font-semibold text-sm"
                                title="Italic (Ctrl+I)"
                              >
                                <span className="italic">I</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => applyFormat('__')}
                                className="px-3 py-1.5 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors font-semibold text-sm"
                                title="Underline"
                              >
                                <span className="underline">U</span>
                              </button>
                              <div className="w-px h-5 bg-slate-300 dark:bg-slate-600"></div>
                              <button
                                type="button"
                                onClick={() => insertAtCursor('- ')}
                                className="px-3 py-1.5 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                                title="Bullet List"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                </svg>
                              </button>
                              <button
                                type="button"
                                onClick={() => insertAtCursor('1. ')}
                                className="px-3 py-1.5 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors font-semibold text-sm"
                                title="Numbered List"
                              >
                                1.
                              </button>
                              <div className="w-px h-5 bg-slate-300 dark:bg-slate-600"></div>
                              <button
                                type="button"
                                onClick={() => insertAtCursor('> ')}
                                className="px-3 py-1.5 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                                title="Quote"
                              >
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                  <path d="M14.017 21v-3.999c0-1.105.398-2.024 1.195-2.758.797-.733 1.787-1.1 2.97-1.1.529 0 1.09.07 1.683.211v-3.001c-.564-.164-1.136-.246-1.717-.246-1.957 0-3.58.66-4.87 1.978-1.29 1.319-1.934 3.017-1.934 5.094V21h2.673zM5.344 21v-3.999c0-1.105.398-2.024 1.195-2.758.797-.733 1.787-1.1 2.97-1.1.529 0 1.09.07 1.683.211v-3.001c-.564-.164-1.136-.246-1.717-.246-1.957 0-3.58.66-4.87 1.978-1.29 1.319-1.934 3.017-1.934 5.094V21h2.673z"/>
                                </svg>
                              </button>
                            </div>
                            
                            {/* Textarea */}
                            <textarea
                              value={block.content}
                              onChange={(e) => updateBlock(block.id, e.target.value)}
                              onFocus={() => handleTextareaFocus(block.id)}
                              onSelect={handleTextareaSelect}
                              onKeyDown={(e) => handleKeyDown(e, block.id)}
                              rows={6}
                              data-block-id={block.id}
                              className="w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent font-mono leading-relaxed"
                              placeholder="Enter your narrative text here...

Formatting:
**bold** or __bold__
*italic*
- bullet
1. numbered
> quote"
                            />
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={block.content && block.content.startsWith('data:image') ? '📁 Image uploaded from your computer' : block.content}
                                disabled={block.content && block.content.startsWith('data:image')}
                                onChange={(e) => updateBlock(block.id, e.target.value)}
                                className="flex-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-sm cursor-not-allowed"
                                placeholder="https://images.unsplash.com/photo-... or upload below"
                              />
                              <button
                                type="button"
                                onClick={() => triggerFileInput(block.id)}
                                className="px-4 py-2 rounded-lg bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 hover:bg-primary-200 dark:hover:bg-primary-900/50 transition-colors font-medium text-sm whitespace-nowrap"
                              >
                                📁 Upload
                              </button>
                            </div>
                            {block.content && block.content.startsWith('data:image') && (
                              <div className="flex items-center gap-2 p-2 bg-slate-100 dark:bg-slate-700 rounded-lg">
                                <img src={block.content} alt="Preview" className="w-16 h-16 object-cover rounded-lg" />
                                <span className="text-xs text-slate-500 dark:text-slate-400">Uploaded image</span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setFormData({
                                      ...formData,
                                      blocks: formData.blocks.map(b =>
                                        b.id === block.id ? { ...b, content: '' } : b
                                      )
                                    })
                                    setIsDirty(true)
                                  }}
                                  className="p-0.5 text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 transition-colors"
                                  title="Remove image"
                                >
                                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                  </svg>
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => navigate('/dashboard/projects')}
                  className="flex-1 px-6 py-3 rounded-xl border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-medium transition-colors"
                >
                  {isEditMode ? 'Save Changes' : 'Create Project'}
                </button>
              </div>
            </div>

            {/* Right: Live Preview */}
            <div className="lg:w-96 flex-shrink-0">
              <div className="sticky top-8">
                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center gap-2">
                    <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Live Preview</span>
                  </div>
                  <div className="p-6 max-h-[calc(100vh-200px)] overflow-y-auto">
                    <PreviewContent />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </DashboardLayout>
  )
}

export default ProjectEditor
