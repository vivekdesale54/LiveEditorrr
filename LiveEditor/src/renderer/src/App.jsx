import { useState } from 'react'
import Editor from '@monaco-editor/react'

self.MonacoEnvironment = {
  getWorkerUrl: function () {
    return `data:text/javascript;charset=utf-8,${encodeURIComponent(`
      self.MonacoEnvironment = { baseUrl: '/' };
      importScripts('node_modules/monaco-editor/min/vs/base/worker/workerMain.js');`)}`
  }
}

const languages = [
  'javascript',
  'typescript',
  'python',
  'html',
  'css',
  'json',
  'cpp',
  'java',
  'markdown',
  'sql'
]

export default function App() {
  const [files, setFiles] = useState([
    {
      name: 'index.js',
      language: 'javascript',
      content: `function sayHi() {\n  console.log("Hello world");\n}`
    }
  ])
  const [activeFileIndex, setActiveFileIndex] = useState(0)

  const handleEditorChange = (value) => {
    const updatedFiles = [...files]
    updatedFiles[activeFileIndex].content = value
    setFiles(updatedFiles)
  }

  const createNewFile = () => {
    setFiles([
      ...files,
      {
        name: `newFile${files.length + 1}.js`,
        language: 'javascript',
        content: ''
      }
    ])
    setActiveFileIndex(files.length)
  }

  const deleteFile = (index) => {
    const updated = files.filter((_, i) => i !== index)
    setFiles(updated)
    setActiveFileIndex(0)
  }

  const handleLanguageChange = (index, newLang) => {
    const updatedFiles = [...files]
    updatedFiles[index].language = newLang
    setFiles(updatedFiles)
  }

  return (
    <div className="flex h-screen text-white font-mono bg-gray-950">
      {/* Sidebar */}
      <div className="w-72 bg-gray-900 p-4 border-r border-gray-800 flex flex-col">
        <div className="text-xl font-bold mb-4">Files ({files.length})</div>

        <div className="flex-1 space-y-3 overflow-auto">
          {files.map((file, index) => (
            <div
              key={index}
              className={`flex flex-col p-2 rounded ${
                index === activeFileIndex ? 'bg-gray-700' : 'hover:bg-gray-800 cursor-pointer'
              }`}
            >
              <div
                className="flex justify-between items-center"
                onClick={() => setActiveFileIndex(index)}
              >
                <span className="truncate">📄 {file.name}</span>
                <button
                  className="text-red-400 hover:text-red-600 ml-2"
                  onClick={(e) => {
                    e.stopPropagation()
                    deleteFile(index)
                  }}
                >
                  ✖
                </button>
              </div>

              <select
                className="bg-gray-800 mt-2 text-sm text-white rounded p-1"
                value={file.language}
                onChange={(e) => handleLanguageChange(index, e.target.value)}
              >
                {languages.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>

        <button
          onClick={createNewFile}
          className="mt-4 w-full py-2 bg-green-600 hover:bg-green-700 text-sm rounded"
        >
          ➕ New File
        </button>
      </div>

      {/* Editor */}
      <div className="flex-1">
        <Editor
          height="100%"
          theme="vs-dark"
          language={files[activeFileIndex]?.language}
          value={files[activeFileIndex]?.content}
          onChange={handleEditorChange}
        />
      </div>
    </div>
  )
}
