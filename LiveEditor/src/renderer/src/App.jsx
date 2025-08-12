// App.jsx
import React, { useEffect, useRef, useState } from "react";
import Editor from "@monaco-editor/react";
import { Resizable } from "re-resizable";

/* Monaco worker setup (same as your snippet) */
self.MonacoEnvironment = {
  getWorkerUrl: function () {
    return `data:text/javascript;charset=utf-8,${encodeURIComponent(`
      self.MonacoEnvironment = { baseUrl: '/' };
      importScripts('node_modules/monaco-editor/min/vs/base/worker/workerMain.js');`)}`;
  }
};

/* Supported languages & icons */
const languages = [
  "javascript",
  "typescript",
  "python",
  "html",
  "css",
  "json",
  "cpp",
  "java",
  "markdown",
  "sql"
];

const fileIcons = {
  javascript: "📜",
  typescript: "📘",
  python: "🐍",
  html: "🌐",
  css: "🎨",
  json: "🗂️",
  cpp: "⚙️",
  java: "☕",
  markdown: "📝",
  sql: "🗄️"
};

export default function App() {
  /* file tree state (nested) */
  const [structure, setStructure] = useState([
    {
      type: "folder",
      name: "src",
      expanded: true,
      children: [
        {
          type: "file",
          name: "index.js",
          language: "javascript",
          content: `function sayHi() {\n  console.log("Hello world");\n}`
        }
      ]
    }
  ]);

  const [activeFile, setActiveFile] = useState(null);
  const [contextMenu, setContextMenu] = useState(null); // {x,y,node,parent}
  const [clipboard, setClipboard] = useState(null);
  const [renamingNode, setRenamingNode] = useState(null);
  const contextMenuRef = useRef(null);

  /* input panel (left-bottom) */
  const [showInputPanel, setShowInputPanel] = useState(false);
  const [inputText, setInputText] = useState("");

  /* output panel */
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);

  /* hide context menu on outside click or Esc */
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (contextMenuRef.current && !contextMenuRef.current.contains(e.target)) {
        setContextMenu(null);
      }
    };
    const handleEsc = (e) => {
      if (e.key === "Escape") {
        setContextMenu(null);
        setRenamingNode(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  /* ---------- File tree operations ---------- */

  const setStructureAndCloseMenu = (newStructure) => {
    setStructure(newStructure);
    setContextMenu(null);
  };

  const toggleFolder = (folder) => {
    folder.expanded = !folder.expanded;
    setStructure([...structure]);
  };

  const addFile = (folder) => {
    const nameBase = `newFile${folder.children.length + 1}.js`;
    folder.children.push({
      type: "file",
      name: nameBase,
      language: "javascript",
      content: ""
    });
    setStructure([...structure]);
    setContextMenu(null);
  };

  const addFolder = (folder) => {
    folder.children.push({
      type: "folder",
      name: `newFolder${folder.children.length + 1}`,
      expanded: true,
      children: []
    });
    setStructure([...structure]);
    setContextMenu(null);
  };

  const deleteNode = (parent, node) => {
    if (!parent) {
      // top-level deletion
      setStructure(structure.filter((n) => n !== node));
    } else {
      parent.children = parent.children.filter((c) => c !== node);
      setStructure([...structure]);
    }
    setContextMenu(null);
    // if deleted active file, reset active
    if (activeFile === node) setActiveFile(null);
  };

  const copyNode = (node) => {
    setClipboard(JSON.parse(JSON.stringify(node)));
    setContextMenu(null);
  };

  const pasteNode = (folder) => {
    if (clipboard) {
      folder.children.push(JSON.parse(JSON.stringify(clipboard)));
      setStructure([...structure]);
      setContextMenu(null);
    }
  };

  const changeLanguage = (node, lang) => {
    node.language = lang;
    setStructure([...structure]);
  };

  const renameNode = (node, newName) => {
    node.name = newName;
    setRenamingNode(null);
    setStructure([...structure]);
  };

  const handleEditorChange = (value) => {
    if (activeFile) {
      activeFile.content = value;
      setStructure([...structure]);
    }
  };

  /* ---------- Run / Compile ---------- */
  const runCode = async () => {
    if (!activeFile) {
      alert("Select a file to run");
      return;
    }
    setOutput("");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:3000/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: activeFile.content,
          language: activeFile.language,
          roomId: "default-room",
          input: inputText
        })
      });

      if (res.ok) {
        setOutput("✅ Submitted. Worker will process the job — check server/worker logs or polling endpoint for results.");
        // optional: if you have a result endpoint, poll it here.
      } else {
        const txt = await res.text();
        setOutput("❌ Submission failed: " + txt);
      }
    } catch (err) {
      setOutput("❌ Error: " + (err.message || err));
    } finally {
      setLoading(false);
    }
  };

  /* ---------- UI renderer for file tree (recursive) ---------- */
  const renderNode = (node, depth = 0, parent = null) => {
    const paddingLeft = depth * 16 + (node.type === "folder" ? 8 : 24);
    if (node.type === "folder") {
      return (
        <div key={`${node.name}-${depth}`} className="select-none">
          <div
            onClick={() => toggleFolder(node)}
            onContextMenu={(e) => {
              e.preventDefault();
              setContextMenu({ x: e.clientX, y: e.clientY, node, parent });
            }}
            className="flex items-center px-2 py-1 cursor-pointer hover:bg-gray-800 text-gray-300"
            style={{ paddingLeft }}
            title={node.name}
          >
            <span className="mr-2">{node.expanded ? "📂" : "📁"}</span>
            {renamingNode === node ? (
              <input
                autoFocus
                defaultValue={node.name}
                onBlur={(e) => renameNode(node, e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") renameNode(node, e.target.value);
                }}
                className="bg-gray-700 text-white px-1 ml-1 rounded text-sm"
              />
            ) : (
              <span className="ml-1 truncate">{node.name}</span>
            )}
          </div>

          {node.expanded &&
            node.children.map((child) => renderNode(child, depth + 1, node))}
        </div>
      );
    } else {
      return (
        <div
          key={`${node.name}-${depth}`}
          onClick={() => setActiveFile(node)}
          onContextMenu={(e) => {
            e.preventDefault();
            setContextMenu({ x: e.clientX, y: e.clientY, node, parent });
          }}
          className={`flex items-center px-2 py-1 cursor-pointer ${
            activeFile === node ? "bg-gray-700" : "hover:bg-gray-800"
          }`}
          style={{ paddingLeft }}
          title={node.name}
        >
          <span className="mr-2">{fileIcons[node.language] || "📄"}</span>

          {renamingNode === node ? (
            <input
              autoFocus
              defaultValue={node.name}
              onBlur={(e) => renameNode(node, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") renameNode(node, e.target.value);
              }}
              className="bg-gray-700 text-white px-1 ml-1 rounded text-sm"
            />
          ) : (
            <span className="ml-1 truncate">{node.name}</span>
          )}

          <select
            value={node.language}
            onChange={(e) => changeLanguage(node, e.target.value)}
            onClick={(e) => e.stopPropagation()}
            className="ml-auto bg-gray-800 text-xs text-gray-300 rounded px-1 py-0.5"
            title="Change language"
          >
            {languages.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
        </div>
      );
    }
  };

  return (
    <div className="flex h-screen text-white font-mono bg-gray-950 relative">
      {/* Sidebar */}
      <div className="w-72 bg-gray-900 border-r border-gray-800 flex flex-col relative">
        <div className="px-4 py-3 text-sm font-bold text-gray-300 border-b border-gray-800">
          EXPLORER
        </div>

        <div className="flex-1 overflow-auto">{structure.map((n) => renderNode(n))}</div>

        {/* context menu */}
        {contextMenu && (
          <div
            ref={contextMenuRef}
            style={{ position: "absolute", top: contextMenu.y, left: contextMenu.x }}
            className="bg-gray-800 border border-gray-700 rounded shadow-lg text-sm z-50"
          >
            {contextMenu.node.type === "folder" && (
              <>
                <div className="px-3 py-1 hover:bg-gray-700 cursor-pointer" onClick={() => addFile(contextMenu.node)}>
                  ➕ New File
                </div>
                <div className="px-3 py-1 hover:bg-gray-700 cursor-pointer" onClick={() => addFolder(contextMenu.node)}>
                  📁 New Folder
                </div>
                <div className="px-3 py-1 hover:bg-gray-700 cursor-pointer" onClick={() => pasteNode(contextMenu.node)}>
                  📋 Paste
                </div>
              </>
            )}

            <div className="px-3 py-1 hover:bg-gray-700 cursor-pointer" onClick={() => setRenamingNode(contextMenu.node)}>
              ✏️ Rename
            </div>
            <div className="px-3 py-1 hover:bg-gray-700 cursor-pointer" onClick={() => copyNode(contextMenu.node)}>
              📄 Copy
            </div>
            <div className="px-3 py-1 hover:bg-gray-700 cursor-pointer text-red-400" onClick={() => deleteNode(contextMenu.parent, contextMenu.node)}>
              🗑️ Delete
            </div>
          </div>
        )}
      </div>

      {/* Editor + Run Panel */}
      <div className="flex-1 flex flex-col">
        {activeFile ? (
          <>
            {/* top bar with run + toggle input */}
            <div className="flex items-center p-2 bg-gray-900 border-b border-gray-800 gap-2">
              <div className="flex items-center gap-2">
                <div className="text-sm text-gray-300">{activeFile.name}</div>
                <div className="text-xs text-gray-400 px-2 py-0.5 bg-gray-800 rounded">{activeFile.language}</div>
              </div>

              <div className="ml-auto flex items-center gap-2">
                <button
                  onClick={() => setShowInputPanel((s) => !s)}
                  className="bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-sm"
                >
                  {showInputPanel ? "Hide Input" : "Show Input"}
                </button>

                <button
                  onClick={runCode}
                  disabled={loading}
                  className="bg-green-600 hover:bg-green-700 px-4 py-1 rounded text-sm disabled:bg-gray-600"
                >
                  {loading ? "Running..." : "▶ Run"}
                </button>
              </div>
            </div>

            {/* main editor area */}
            <Editor
              height="60%"
              theme="vs-dark"
              language={activeFile.language}
              value={activeFile.content}
              onChange={handleEditorChange}
            />

            {/* Resizable output panel */}
            <Resizable
              defaultSize={{ width: "100%", height: 220 }}
              minHeight={80}
              maxHeight={600}
              enable={{ top: true }}
              style={{ background: "#000" }}
              className="border-t border-gray-800"
            >
              <div className="h-full p-3 text-sm text-green-300 overflow-auto">
                <div className="flex justify-between items-center mb-2">
                  <div className="text-gray-400">Output</div>
                  <button
                    onClick={() => {
                      setOutput("");
                    }}
                    className="text-red-400 hover:text-red-500 text-xs"
                  >
                    Clear
                  </button>
                </div>
                <pre className="whitespace-pre-wrap">{output || "No output yet."}</pre>
              </div>
            </Resizable>
          </>
        ) : (
          <div className="h-full flex items-center justify-center text-gray-500">Select a file to edit</div>
        )}
      </div>

      {/* Left-bottom toggleable input panel (absolute positioned) */}
      <div className="absolute bottom-4 left-4 z-40 flex flex-col items-start">
        <button
          onClick={() => setShowInputPanel((s) => !s)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded mb-2"
        >
          {showInputPanel ? "Close Input" : "Open Input"}
        </button>

        {showInputPanel && (
          <div className="bg-gray-900 border border-gray-800 rounded shadow-lg w-72 p-3">
            <div className="flex justify-between items-center mb-2">
              <div className="text-sm text-gray-300 font-medium">Program Input</div>
              <button
                onClick={() => {
                  setInputText("");
                }}
                className="text-xs text-gray-400 hover:text-gray-200"
              >
                Clear
              </button>
            </div>
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Enter stdin values here..."
              className="w-full bg-gray-800 text-white p-2 rounded text-sm h-36 resize-none focus:outline-none"
            />
            <div className="mt-2 flex justify-end">
              <button
                onClick={() => {
                  // optionally auto-close after saving input
                  setShowInputPanel(false);
                }}
                className="bg-green-600 hover:bg-green-700 px-3 py-1 rounded text-sm"
              >
                Save Input
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
