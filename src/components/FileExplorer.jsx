import React, { useState } from 'react'
import { useProject } from '../context/ProjectContext'
import { File, Folder, Play, Trash2, Edit3, Plus } from 'lucide-react'

export default function FileExplorer() {
  const { files, openFile, setOpenFile, createFile, deleteFile, renameFile, entryFile, setAsEntry } = useProject()
  const [newPath, setNewPath] = useState('')
  const [showNewFile, setShowNewFile] = useState(false)

  function onCreate() {
    if (!newPath) return
    createFile(newPath, getFileTemplate(newPath))
    setNewPath('')
    setShowNewFile(false)
  }

  function getFileTemplate(path) {
    const extension = path.split('.').pop()
    const fileName = path.split('/').pop().split('.')[0]
    
    switch (extension) {
      case 'jsx':
        return `import React from 'react'

export default function ${fileName}() {
  return (
    <div style={{ padding: '20px' }}>
      <h1>${fileName} Component</h1>
      <p>This is a new React component.</p>
    </div>
  )
}`
      case 'js':
        return `// ${fileName}.js
export default function ${fileName}() {
  return 'Hello from ${fileName}!'
}`
      case 'css':
        return `/* ${fileName}.css */
.${fileName.toLowerCase()} {
  padding: 20px;
  font-family: Arial, sans-serif;
  /* Your styles here */
}`
      case 'html':
        return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${fileName}</title>
</head>
<body>
  <h1>${fileName}</h1>
</body>
</html>`
      default:
        return `// ${fileName}.${extension}`
    }
  }

  function getFileIcon(path) {
    const extension = path.split('.').pop()
    switch (extension) {
      case 'jsx':
      case 'js':
        return '🟨'
      case 'css':
        return '🎨'
      case 'html':
        return '🌐'
      case 'json':
        return '📄'
      default:
        return '📄'
    }
  }

  return (
    <div className="p-3 h-full flex flex-col bg-gray-50">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-gray-700">Files</h3>
        <button 
          className="p-1 hover:bg-gray-200 rounded"
          onClick={() => setShowNewFile(!showNewFile)}
          title="Add new file"
        >
          <Plus size={16} />
        </button>
      </div>

      {showNewFile && (
        <div className="flex gap-2 mb-3">
          <input 
            className="flex-1 border px-2 py-1 rounded text-sm" 
            value={newPath} 
            onChange={e => setNewPath(e.target.value)} 
            placeholder="src/MyComponent.jsx"
            onKeyPress={e => e.key === 'Enter' && onCreate()}
          />
          <button 
            className="px-2 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700" 
            onClick={onCreate}
          >
            Add
          </button>
        </div>
      )}

      <div className="flex-1 overflow-auto">
        {Object.keys(files).map(path => (
          <div key={path} className={`p-2 rounded flex items-center justify-between hover:bg-gray-100 ${openFile === path ? 'bg-blue-100 border-l-2 border-blue-500' : ''}`}>
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <span className="text-sm">{getFileIcon(path)}</span>
              <div 
                onClick={() => setOpenFile(path)} 
                className="cursor-pointer text-sm truncate flex-1"
                title={path}
              >
                {path.split('/').pop()}
              </div>
              {entryFile === path && <span className="text-xs text-green-600 font-medium">(entry)</span>}
            </div>
            <div className="flex gap-1">
                  <button 
                    className="p-1 hover:bg-gray-200 rounded text-green-600" 
                    onClick={() => {
                      setAsEntry(path)
                      alert(`Set ${path} as entry point! Now click "Save & Run" to see it in the preview.`)
                    }}
                    title="Set as entry point"
                  >
                    <Play size={12} />
                  </button>
              <button 
                className="p-1 hover:bg-gray-200 rounded text-gray-600" 
                onClick={() => {
                  const np = prompt('Rename to', path)
                  if (np) renameFile(path, np)
                }}
                title="Rename file"
              >
                <Edit3 size={12} />
              </button>
              <button 
                className="p-1 hover:bg-gray-200 rounded text-red-500" 
                onClick={() => deleteFile(path)}
                title="Delete file"
              >
                <Trash2 size={12} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
