import React, { useEffect, useRef, useState } from 'react'
import { useProject } from '../context/ProjectContext'
import { Trash2, AlertCircle, Info, XCircle } from 'lucide-react'

export default function Preview() {
  const { files, runSignal, theme, entryFile } = useProject()
  const iframeRef = useRef()
  const [logs, setLogs] = useState([])
  const [errors, setErrors] = useState([])

  const clearConsole = () => {
    setLogs([])
    setErrors([])
  }

  useEffect(() => {
    function onMessage(e) {
      try {
        const msg = e.data || {}
        if (msg && msg.type === 'cipherstudio:log') {
          setLogs(prev => [...prev, { 
            message: String(msg.payload), 
            type: 'log', 
            timestamp: new Date().toLocaleTimeString() 
          }])
        } else if (msg && msg.type === 'cipherstudio:error') {
          setErrors(prev => [...prev, { 
            message: String(msg.payload), 
            type: 'error', 
            timestamp: new Date().toLocaleTimeString() 
          }])
        }
      } catch (err) {
        // ignore
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  useEffect(() => {
    // rebuild iframe content when files or runSignal changes
    if (!iframeRef.current) return
    const doc = iframeRef.current.contentDocument

    // pick entry file - prefer explicit entryFile from project context when present
    const entryPath = (() => {
      if (typeof entryFile === 'string' && entryFile && files[entryFile]) return entryFile
      if (Object.keys(files).includes('src/index.jsx')) return 'src/index.jsx'
      if (Object.keys(files).includes('src/index.js')) return 'src/index.js'
      if (Object.keys(files).includes('src/App.jsx')) return 'src/App.jsx'
      return Object.keys(files)[0]
    })()

    const appSource = (files[entryPath] && files[entryPath].code) || ''

    // Transform imports/exports into runnable code inside the iframe.
    function transformFileContent(src) {
      // Handle imports/exports and keep JSX as-is for Babel to handle
      return src
        .replace(/^\s*import[^\n]*\n/gm, '')
        .replace(/^\s*export\s+default\s+function\s+([A-Za-z0-9_]+)\s*\(/gm, 'function $1(')
        .replace(/^\s*export\s+function\s+([A-Za-z0-9_]+)\s*\(/gm, 'function $1(')
        .replace(/^\s*export\s+default\s+/gm, '')
        .replace(/^\s*export\s+/gm, '')
        .replace(/export\s+default\s+([A-Za-z0-9_]+)/g, 'window.$1 = $1')
    }

    // Build a combined script where non-entry files come first, then the entry file.
    const otherPaths = Object.keys(files).filter(p => p !== entryPath)
    const combined = otherPaths.map(p => transformFileContent(files[p].code)).join('\n') + '\n' + transformFileContent(appSource)

    const bg = theme === 'dark' ? '#0b1220' : '#ffffff'

    const html = `
      <!doctype html>
      <html>
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <style>
            html,body,#root{height:60%;margin:0;padding:0;}
            body{font-family: Inter, system-ui, sans-serif;background:${bg};color:${theme==='dark'?'#eee':'#111'};} 
            #cs-console{height:40%;overflow:auto;padding:8px;border-top:1px solid rgba(0,0,0,0.1);font-family:monospace}
            .error { color: #ff6b6b; }
            .warn { color: #ffd93d; }
            .info { color: #6bcf7f; }
          </style>
        </head>
        <body>
          <div id="root"></div>
          <div id="cs-console"></div>
          <script src="https://unpkg.com/react@18/umd/react.development.js"></script>
          <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"></script>
          <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
          <script>
            (function(){
              // capture console methods
              const origLog = console.log
              const origError = console.error
              const origWarn = console.warn
              const origInfo = console.info
              
              function sendToParent(type, args) {
                try {
                  const msg = Array.from(args).map(a => (typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a))).join(' ')
                  const el = document.getElementById('cs-console')
                  const div = document.createElement('div')
                  div.className = type
                  div.textContent = '[' + new Date().toLocaleTimeString() + '] ' + msg
                  el.appendChild(div)
                  el.scrollTop = el.scrollHeight
                  window.parent.postMessage({ type: 'cipherstudio:' + type, payload: msg }, '*')
                } catch(e) {}
              }
              
              console.log = function(){
                sendToParent('log', arguments)
                origLog.apply(console, arguments)
              }
              
              console.error = function(){
                sendToParent('error', arguments)
                origError.apply(console, arguments)
              }
              
              console.warn = function(){
                sendToParent('warn', arguments)
                origWarn.apply(console, arguments)
              }
              
              console.info = function(){
                sendToParent('info', arguments)
                origInfo.apply(console, arguments)
              }
              
              // capture unhandled errors
              window.addEventListener('error', function(e) {
                sendToParent('error', [e.error ? e.error.toString() : e.message])
              })
              
              window.addEventListener('unhandledrejection', function(e) {
                sendToParent('error', [e.reason ? e.reason.toString() : 'Unhandled Promise Rejection'])
              })
            })()
          </script>
          <script>
            try {
              // Global root management - ensure only one root exists
              if (!window.csGlobalRoot) {
                window.csGlobalRoot = ReactDOM.createRoot(document.getElementById('root'));
              }

              // Make createRoot available globally
              window.createRoot = ReactDOM.createRoot;

              // Error Boundary Component
              class ErrorBoundary extends React.Component {
                constructor(props) {
                  super(props);
                  this.state = { hasError: false, error: null };
                }

                static getDerivedStateFromError(error) {
                  return { hasError: true, error };
                }

                componentDidCatch(error, errorInfo) {
                  console.error('Error caught by boundary:', error, errorInfo);
                }

                render() {
                  if (this.state.hasError) {
                    return React.createElement('div', {
                      style: { 
                        padding: '20px', 
                        color: '#ff6b6b', 
                        backgroundColor: '#ffe0e0',
                        border: '1px solid #ff6b6b',
                        borderRadius: '4px',
                        margin: '10px'
                      }
                    }, [
                      React.createElement('h3', { key: 'title' }, 'Something went wrong:'),
                      React.createElement('pre', { 
                        key: 'error',
                        style: { fontSize: '12px', marginTop: '10px' }
                      }, this.state.error ? this.state.error.toString() : 'Unknown error')
                    ]);
                  }

                  return this.props.children;
                }
              }

              // Clear the root element content
              const rootElement = document.getElementById('root');
              if (rootElement) {
                rootElement.innerHTML = '';
              }

              // Execute the code with Babel transformation
              try {
                const codeToExecute = ${JSON.stringify(combined)};
                const transformedCode = Babel.transform(codeToExecute, {
                  presets: ['react']
                }).code;
                eval(transformedCode);
              } catch (transformError) {
                console.error('Code execution error:', transformError);
                throw transformError;
              }

              // Auto-detect a component to render from the combined code:
              (function(){
                // prefer Hello, then App, then any exported function
                const candidates = [];
                
                // Check for Hello component first (user's custom component)
                if (typeof Hello !== 'undefined' && typeof Hello === 'function') {
                  candidates.push(Hello);
                }
                
                // Check for App component
                if (typeof App !== 'undefined' && typeof App === 'function') {
                  candidates.push(App);
                }
                
                // Try to find any exported function
                try {
                  const fnMatch = (${JSON.stringify(combined)}).match(/function\s+([A-Za-z0-9_]+)/);
                  if (fnMatch) {
                    const fnName = fnMatch[1];
                    try { 
                      const maybe = eval(fnName); 
                      if (typeof maybe === 'function' && !candidates.includes(maybe)) {
                        candidates.push(maybe);
                      }
                    } catch(e) {}
                  }
                } catch(e) {}
                
                const Comp = candidates[0];
                
                if (Comp) {
                  // Use the global root to render
                  window.csGlobalRoot.render(React.createElement(ErrorBoundary, null, React.createElement(Comp)));
                } else {
                  console.warn('No component found to render');
                  window.csGlobalRoot.render(React.createElement('div', {
                    style: { 
                      padding: '20px', 
                      textAlign: 'center',
                      color: '#666'
                    }
                  }, 'No component found to render. Make sure you have a default export.'));
                }
              })();
            } catch (e) {
              const el = document.getElementById('cs-console')
              const pre = document.createElement('pre')
              pre.className = 'error'
              pre.textContent = '[' + new Date().toLocaleTimeString() + '] ' + e.toString()
              el.appendChild(pre)
              el.scrollTop = el.scrollHeight
              window.parent.postMessage({ type: 'cipherstudio:error', payload: e.toString() }, '*')
              
              // Also render error in the root
              try {
                if (!window.csGlobalRoot) {
                  window.csGlobalRoot = ReactDOM.createRoot(document.getElementById('root'));
                }
                window.csGlobalRoot.render(React.createElement('div', {
                  style: { 
                    padding: '20px', 
                    color: '#ff6b6b', 
                    backgroundColor: '#ffe0e0',
                    border: '1px solid #ff6b6b',
                    borderRadius: '4px',
                    margin: '10px'
                  }
                }, [
                  React.createElement('h3', { key: 'title' }, 'Compilation Error:'),
                  React.createElement('pre', { 
                    key: 'error',
                    style: { fontSize: '12px', marginTop: '10px' }
                  }, e.toString())
                ]));
              } catch (renderError) {
                console.error('Failed to render error:', renderError);
              }
            }
          </script>
        </body>
      </html>
    `

    setLogs([])
    setErrors([])
    doc.open()
    doc.write(html)
    doc.close()
  }, [files, runSignal, theme, entryFile])

  const allMessages = [...logs, ...errors].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))

  return (
    <div className="h-full flex flex-col">
      <div style={{flex: '1 1 60%'}}>
        <iframe title="preview" ref={iframeRef} className="w-full h-full" style={{border: 'none'}} />
      </div>
      <div style={{flex: '1 1 40%'}} className="bg-gray-900 text-white text-xs overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-2 border-b border-gray-700">
          <div className="font-semibold flex items-center gap-2">
            <Info size={14} />
            Console
            {allMessages.length > 0 && (
              <span className="text-gray-400 text-xs">({allMessages.length})</span>
            )}
          </div>
          <button 
            onClick={clearConsole}
            className="p-1 hover:bg-gray-700 rounded"
            title="Clear console"
          >
            <Trash2 size={12} />
          </button>
        </div>
        <div className="flex-1 overflow-auto p-2 font-mono">
          {allMessages.length === 0 ? (
            <div className="text-gray-400 text-center py-4">No logs yet</div>
          ) : (
            allMessages.map((msg, i) => (
              <div key={i} className={`mb-1 flex items-start gap-2 ${
                msg.type === 'error' ? 'text-red-400' : 
                msg.type === 'warn' ? 'text-yellow-400' : 
                msg.type === 'info' ? 'text-blue-400' : 'text-gray-300'
              }`}>
                {msg.type === 'error' && <XCircle size={12} className="mt-0.5 flex-shrink-0" />}
                {msg.type === 'warn' && <AlertCircle size={12} className="mt-0.5 flex-shrink-0" />}
                {msg.type === 'info' && <Info size={12} className="mt-0.5 flex-shrink-0" />}
                <span className="text-gray-500 text-xs">{msg.timestamp}</span>
                <span className="whitespace-pre-wrap flex-1">{msg.message}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
