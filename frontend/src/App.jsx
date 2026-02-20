import { Routes, Route } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext'
import LandingPage from './pages/LandingPage'
import ProjectDetail from './pages/ProjectDetail'
import ProjectsArchive from './pages/ProjectsArchive'
import Dashboard from './pages/Dashboard'
import DashboardProjects from './pages/DashboardProjects'
import ProjectEditor from './pages/ProjectEditor'
import DashboardSkills from './pages/DashboardSkills'
import DashboardExperience from './pages/DashboardExperience'

function App() {
  return (
    <ThemeProvider>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/project/:id" element={<ProjectDetail />} />
        <Route path="/projects" element={<ProjectsArchive />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/dashboard/projects" element={<DashboardProjects />} />
        <Route path="/dashboard/projects/new" element={<ProjectEditor />} />
        <Route path="/dashboard/projects/:id" element={<ProjectEditor />} />
        <Route path="/dashboard/skills" element={<DashboardSkills />} />
        <Route path="/dashboard/experience" element={<DashboardExperience />} />
      </Routes>
    </ThemeProvider>
  )
}

export default App
