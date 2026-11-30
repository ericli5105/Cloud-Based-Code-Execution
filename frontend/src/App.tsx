import { useCallback, useEffect, useState } from 'react'
import CodeEditor from './components/CodeEditor.tsx'
import EditorToolbar from './components/EditorToolbar.tsx'
import Header from './components/Header.tsx'
import OutputPanel from './components/OutputPanel.tsx'
import ResourceLimits from './components/ResourceLimits.tsx'
import SplitPane from './components/SplitPane.tsx'
import { defaultSource, fileNameFor, initialDrafts } from './constants/examples.ts'
import { useBackendStatus } from './hooks/useBackendStatus.ts'
import { useExecution } from './hooks/useExecution.ts'
import { useLanguages } from './hooks/useLanguages.ts'
import { runShortcutLabel } from './utils/format.ts'
import './App.css'

const INITIAL_LANGUAGE = 'python'

export default function App() {
  const { connection, markOnline, markOffline } = useBackendStatus()
  const languages = useLanguages()
  const [languageId, setLanguageId] = useState(INITIAL_LANGUAGE)
  const [drafts, setDrafts] = useState<Record<string, string>>(initialDrafts)
  const execution = useExecution({ onReachable: markOnline, onUnreachable: markOffline })
  const shortcut = runShortcutLabel()

  const activeLanguageId = languages.some((language) => language.id === languageId)
    ? languageId
    : (languages[0]?.id ?? INITIAL_LANGUAGE)
  const source = drafts[activeLanguageId] ?? defaultSource(activeLanguageId)
  const languageName =
    languages.find((language) => language.id === activeLanguageId)?.name ?? activeLanguageId
  const submittedLanguageName = execution.submittedLanguageId
    ? (languages.find((language) => language.id === execution.submittedLanguageId)?.name ??
      execution.submittedLanguageId)
    : null

  const run = useCallback(() => {
    execution.run(activeLanguageId, source)
  }, [execution, activeLanguageId, source])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Enter' || event.altKey || event.shiftKey) return
      if (!event.metaKey && !event.ctrlKey) return
      event.preventDefault()
      run()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [run])

  return (
    <div className="app">
      <a className="skip-link" href="#editor">
        Skip to editor
      </a>
      <Header
        connection={connection}
        languages={languages}
        languageId={activeLanguageId}
        onLanguageChange={setLanguageId}
        languageDisabled={execution.running}
      />
      <SplitPane
        leading={
          <section className="pane pane-editor" aria-label="Code editor">
            <EditorToolbar
              fileName={fileNameFor(activeLanguageId)}
              languageId={activeLanguageId}
              source={source}
              running={execution.running}
              canRun={source.trim().length > 0}
              shortcut={shortcut}
              onReset={() => {
                setDrafts((current) => ({
                  ...current,
                  [activeLanguageId]: defaultSource(activeLanguageId),
                }))
              }}
              onRun={run}
            />
            <CodeEditor
              languageId={activeLanguageId}
              source={source}
              readOnly={execution.running}
              onChange={(value) => {
                setDrafts((current) => ({ ...current, [activeLanguageId]: value }))
              }}
              onRun={run}
            />
          </section>
        }
        trailing={
          <OutputPanel
            connection={connection}
            running={execution.running}
            result={execution.result}
            failure={execution.failure}
            notice={execution.notice}
            languageName={submittedLanguageName ?? languageName}
            shortcut={shortcut}
            onClear={execution.clear}
          />
        }
      />
      <ResourceLimits shortcut={shortcut} />
    </div>
  )
}
