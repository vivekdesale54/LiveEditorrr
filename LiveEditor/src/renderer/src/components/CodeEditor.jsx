import Editor from '@monaco-editor/react'
import PropTypes from 'prop-types'

export default function CodeEditor({ code, onChange, language }) {
  return (
    <Editor
      height="100%"
      theme="vs-dark"
      defaultLanguage={language}
      defaultValue={code}
      value={code}
      onChange={(value) => onChange(value || "")}
      options={{
        fontSize: 14,
        wordWrap: "on",
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        automaticLayout: true
      }}
    />
  );
}

CodeEditor.propTypes = {
  code: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  language: PropTypes.string.isRequired
}
