import React from 'react'
import { ProjectProvider } from './context/ProjectContext'
import Navbar from './components/Navbar'
import FileExplorer from './components/FileExplorer'
import Editor from './components/Editor'
import Preview from './components/Preview'

export default function App() {
  return (
    <ProjectProvider>
      <div className="h-screen flex flex-col bg-gray-50">
        <Navbar />
        <div className="flex flex-1 overflow-hidden">
          {/* File Explorer Sidebar */}
          <aside className="w-64 border-r border-gray-200 bg-white shadow-sm">
            <FileExplorer />
          </aside>

          {/* Main Editor Area */}
          <main className="flex-1 flex flex-col bg-white">
            <div className="flex-1">
              <Editor />
            </div>
          </main>

          {/* Preview Panel */}
          <section className="w-96 border-l border-gray-200 bg-white shadow-sm">
            <Preview />
          </section>
        </div>
      </div>
    </ProjectProvider>
  )
}
