import React, { createContext, useContext, useEffect, useState } from 'react'
import { saveProjectToLocalStorage, loadProjectFromLocalStorage } from '../utils/localStorage'

const ProjectContext = createContext()

const defaultFiles = {
  'src/App.jsx': {
    code: `import React from 'react'

export default function App() {
  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1 style={{ color: '#2563eb' }}>Welcome to CipherStudio!</h1>
      <p>Your React development environment is ready.</p>
    </div>
  )
}
`,
    active: true,
  },
  'src/index.jsx': {
    code: `import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'

createRoot(document.getElementById('root')).render(<App />)
`,
    active: false,
  },
}

export function ProjectProvider({ children }) {
  const [files, setFiles] = useState(defaultFiles)
  const [openFile, setOpenFile] = useState('src/App.jsx')
  const [entryFile, setEntryFile] = useState('src/App.jsx')
  const [projectId, setProjectId] = useState(() => {
    return new URLSearchParams(window.location.search).get('projectId') || 'local'
  })
  const [runSignal, setRunSignal] = useState(0)
  const [theme, setTheme] = useState('dark')

  useEffect(() => {
    const loaded = loadProjectFromLocalStorage(projectId)
    if (loaded) {
      setFiles(loaded.files)
      setOpenFile(loaded.openFile || Object.keys(loaded.files)[0])
      setEntryFile(loaded.entryFile || (loaded.openFile || Object.keys(loaded.files)[0]))
    }
  }, [projectId])

  useEffect(() => {
    saveProjectToLocalStorage(projectId, { files, openFile, entryFile })
  }, [files, openFile, projectId])

  function saveProject() {
    saveProjectToLocalStorage(projectId, { files, openFile, entryFile })
    // Trigger a custom event to notify components that save happened
    window.dispatchEvent(new CustomEvent('cipherstudio:saved'))
  }

  function run() {
    // bump signal to notify Preview to reload
    setRunSignal(s => s + 1)
  }

  function setAsEntry(path) {
    setEntryFile(path)
  }

  function createFile(path, code = '') {
    setFiles(prev => ({ ...prev, [path]: { code, active: true } }))
    setOpenFile(path)
  }

  function deleteFile(path) {
    setFiles(prev => {
      const copy = { ...prev }
      delete copy[path]
      return copy
    })
    // pick another open file
    const remaining = Object.keys(files).filter(p => p !== path)
    setOpenFile(remaining[0] || '')
  }

  function updateFile(path, code) {
    setFiles(prev => ({ ...prev, [path]: { ...(prev[path] || {}), code } }))
    // Manual control - no auto-run, user must click Run button
  }

  function renameFile(oldPath, newPath) {
    setFiles(prev => {
      const copy = { ...prev }
      copy[newPath] = { ...copy[oldPath] }
      delete copy[oldPath]
      return copy
    })
    if (openFile === oldPath) setOpenFile(newPath)
  }

  return (
    <ProjectContext.Provider
      value={{ files, openFile, setOpenFile, createFile, deleteFile, updateFile, renameFile, projectId, setProjectId, saveProject, run, runSignal, theme, setTheme, entryFile, setEntryFile, setAsEntry }}
    >
      {children}
    </ProjectContext.Provider>
  )
}

export function useProject() {
  return useContext(ProjectContext)
}
