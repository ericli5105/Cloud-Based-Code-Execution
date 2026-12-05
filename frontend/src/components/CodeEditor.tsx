import Editor, { type OnMount } from '@monaco-editor/react'
import { LoaderCircle } from 'lucide-react'
import { useEffect, useMemo, useRef } from 'react'
import type { editor } from 'monaco-editor'
import { monacoLanguageId } from '../constants/examples.ts'
import { prepareMonaco } from '../monaco/theme.ts'
import './CodeEditor.css'

type CodeEditorProps = {
  languageId: string
  source: string
  readOnly?: boolean
  theme: 'dark' | 'light'
  fontSize: number
  tabSize: number
  wordWrap: boolean
  minimap: boolean
  onChange: (value: string) => void
  onRun: () => void
}

function EditorLoading() {
  return (
    <div className="editor-loading" role="status">
      <LoaderCircle className="spin" size={18} aria-hidden="true" />
      <span>Loading editor</span>
    </div>
  )
}

export default function CodeEditor({
  languageId,
  source,
  readOnly = false,
  theme,
  fontSize,
  tabSize,
  wordWrap,
  minimap,
  onChange,
  onRun,
}: CodeEditorProps) {
  const onRunRef = useRef(onRun)

  useEffect(() => {
    onRunRef.current = onRun
  }, [onRun])

  const options = useMemo<editor.IStandaloneEditorConstructionOptions>(
    () => ({
      fontSize,
      lineHeight: Math.round(fontSize * 1.55),
      fontFamily: "'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
      fontLigatures: true,
      lineNumbers: 'on',
      glyphMargin: false,
      minimap: { enabled: minimap },
      scrollBeyondLastLine: false,
      automaticLayout: true,
      tabSize,
      wordWrap: wordWrap ? 'on' : 'off',
      insertSpaces: true,
      detectIndentation: false,
      autoIndent: 'full',
      padding: { top: 16, bottom: 16 },
      renderLineHighlight: 'line',
      cursorBlinking: 'smooth',
      cursorSmoothCaretAnimation: 'on',
      smoothScrolling: true,
      roundedSelection: true,
      matchBrackets: 'always',
      bracketPairColorization: { enabled: true },
      guides: { indentation: true, bracketPairs: true },
      suggestOnTriggerCharacters: true,
      quickSuggestions: true,
      wordBasedSuggestions: 'currentDocument',
      parameterHints: { enabled: true },
      acceptSuggestionOnEnter: 'on',
      tabCompletion: 'on',
      formatOnPaste: true,
      formatOnType: true,
      folding: true,
      showFoldingControls: 'mouseover',
      mouseWheelZoom: true,
      fixedOverflowWidgets: true,
      readOnly,
      scrollbar: {
        verticalScrollbarSize: 10,
        horizontalScrollbarSize: 10,
      },
      overviewRulerBorder: false,
      hideCursorInOverviewRuler: true,
      ariaLabel: 'Code editor',
    }),
    [fontSize, minimap, readOnly, tabSize, wordWrap],
  )

  const handleMount: OnMount = (instance, monaco) => {
    instance.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      onRunRef.current()
    })
  }

  return (
    <div className="editor-shell" id="editor">
      <Editor
        className="editor-surface"
        height="100%"
        language={monacoLanguageId(languageId)}
        value={source}
        theme={theme === 'light' ? 'cloudcode-light' : 'cloudcode-dark'}
        loading={<EditorLoading />}
        options={options}
        beforeMount={prepareMonaco}
        onMount={handleMount}
        onChange={(value) => onChange(value ?? '')}
      />
    </div>
  )
}
