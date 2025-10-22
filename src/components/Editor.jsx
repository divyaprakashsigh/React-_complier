import React, { useState, useEffect } from 'react'
import { Editor as MonacoEditor } from '@monaco-editor/react'
import { useProject } from '../context/ProjectContext'

export default function CodeEditor() {
  const { files, openFile, updateFile, theme } = useProject()
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)

  if (!openFile) return <div className="p-4">No file open</div>

  const value = files[openFile]?.code || ''
  const fileExtension = openFile.split('.').pop()

  const getLanguage = (extension) => {
    switch (extension) {
      case 'jsx':
      case 'js':
        return 'javascript'
      case 'tsx':
      case 'ts':
        return 'typescript'
      case 'css':
        return 'css'
      case 'html':
        return 'html'
      case 'json':
        return 'json'
      default:
        return 'javascript'
    }
  }

  const handleEditorChange = (value) => {
    updateFile(openFile, value || '')
    setHasUnsavedChanges(true)
  }

  // Reset unsaved changes when file changes or when saved
  useEffect(() => {
    setHasUnsavedChanges(false)
  }, [openFile])

  // Listen for save events
  useEffect(() => {
    const handleSave = () => {
      setHasUnsavedChanges(false)
    }
    
    window.addEventListener('cipherstudio:saved', handleSave)
    return () => window.removeEventListener('cipherstudio:saved', handleSave)
  }, [])

  return (
    <div className="h-full flex flex-col">
      {/* File header with unsaved indicator */}
      <div className="flex items-center justify-between px-4 py-2 bg-gray-50 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <span className="font-medium text-sm text-gray-700">{openFile}</span>
          {hasUnsavedChanges && (
            <span className="text-xs text-orange-600 font-medium">● Unsaved</span>
          )}
        </div>
        <div className="text-xs text-gray-500">
          {getLanguage(fileExtension).toUpperCase()}
        </div>
      </div>
      
      {/* Editor */}
      <div className="flex-1">
        <MonacoEditor
          height="100%"
          language={getLanguage(fileExtension)}
          value={value}
          onChange={handleEditorChange}
          theme={theme === 'dark' ? 'vs-dark' : 'light'}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            lineNumbers: 'on',
            roundedSelection: false,
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 2,
            wordWrap: 'on',
            formatOnPaste: true,
            formatOnType: true,
          }}
        />
      </div>
    </div>
  )
}
