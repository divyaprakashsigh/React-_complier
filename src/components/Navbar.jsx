import React from 'react'
import { useProject } from '../context/ProjectContext'
import { Play, Save, Moon, Sun, Plus, Code } from 'lucide-react'

export default function Navbar() {
  const { projectId, setProjectId } = useProject()
  const { saveProject, run, theme, setTheme } = useProject()

  function newProject() {
    const id = prompt('New project id (unique):')
    if (id) setProjectId(id)
  }

  function toggleTheme() {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }

  return (
    <nav className="h-12 flex items-center justify-between px-4 bg-white border-b shadow-sm">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Code size={20} className="text-blue-600" />
          <div className="font-bold text-lg text-gray-800">CipherStudio</div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            className="flex items-center gap-1 px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700 transition-colors" 
            onClick={() => { saveProject(); run() }}
            title="Save project and run code"
          >
            <Save size={14} />
            Save & Run
          </button>
          <button 
            className="flex items-center gap-1 px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors" 
            onClick={run}
            title="Run code without saving"
          >
            <Play size={14} />
            Run
          </button>
        </div>
      </div>
      
      <div className="flex items-center gap-3">
        <button 
          className="flex items-center gap-1 px-2 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 transition-colors" 
          onClick={newProject}
        >
          <Plus size={14} />
          New Project
        </button>
        <button 
          className="p-2 border border-gray-300 rounded hover:bg-gray-50 transition-colors" 
          onClick={toggleTheme}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>
        <div className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded">
          {projectId}
        </div>
      </div>
    </nav>
  )
}
