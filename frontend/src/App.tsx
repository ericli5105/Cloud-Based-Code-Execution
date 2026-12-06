import { useCallback, useEffect, useRef, useState } from 'react'
import CodeEditor from './components/CodeEditor.tsx'
import ConfirmDialog, { type ConfirmRequest } from './components/ConfirmDialog.tsx'
import EditorToolbar from './components/EditorToolbar.tsx'
import Header from './components/Header.tsx'
import HistoryPanel from './components/HistoryPanel.tsx'
import OutputPanel from './components/OutputPanel.tsx'
import ResourceLimits from './components/ResourceLimits.tsx'
import SplitPane from './components/SplitPane.tsx'
import StdinPanel from './components/StdinPanel.tsx'
import {
  buildEditorLanguages,
  defaultSource,
  definitionFor,
  fileNameFor,
  languageIdFromFileName,
} from './constants/examples.ts'
import { useBackendStatus } from './hooks/useBackendStatus.ts'
import { useDrafts } from './hooks/useDrafts.ts'
import { useEditorSettings } from './hooks/useEditorSettings.ts'
import { useExecution } from './hooks/useExecution.ts'
import { useHistory } from './hooks/useHistory.ts'
import { useLanguages } from './hooks/useLanguages.ts'
import type { ExecutionResult } from './types/api.ts'
import { historyFromResult, type HistoryEntry } from './types/history.ts'
import { downloadText } from './utils/files.ts'
import { runShortcutLabel } from './utils/format.ts'
import './App.css'

const INITIAL_LANGUAGE = 'python'
const MAX_SOURCE_BYTES = 64 * 1024

export default function App() {
  const { connection, markOnline, markOffline } = useBackendStatus()
  const remoteLanguages = useLanguages()
  const { drafts, updateDraft } = useDrafts()
  const { settings, updateSettings } = useEditorSettings()
  const { entries, add: addHistory, clear: clearHistoryEntries } = useHistory()
  const [languageId, setLanguageId] = useState(INITIAL_LANGUAGE)
  const [editorExpanded, setEditorExpanded] = useState(false)
  const [panel, setPanel] = useState<'output' | 'history'>('output')
  const [stdin, setStdin] = useState('')
  const [confirmRequest, setConfirmRequest] = useState<ConfirmRequest | null>(null)
  const confirmAction = useRef<(() => void) | null>(null)
  const editorLanguages = buildEditorLanguages(remoteLanguages)
  const activeLanguage =
    editorLanguages.find((language) => language.id === languageId) ?? editorLanguages[0]
  const source = drafts[activeLanguage.id] ?? defaultSource(activeLanguage.id)
  const tabSize = settings.tabSize ?? activeLanguage.tabSize
  const shortcut = runShortcutLabel()

  const onResult = useCallback(
    (result: ExecutionResult, submittedLanguage: string, code: string) => {
      const name =
        definitionFor(submittedLanguage)?.name ??
        remoteLanguages?.find((language) => language.id === submittedLanguage)?.name ??
        submittedLanguage
      addHistory(historyFromResult(result, submittedLanguage, name, code))
    },
    [addHistory, remoteLanguages],
  )

  const execution = useExecution({
    onReachable: markOnline,
    onUnreachable: markOffline,
    onResult,
  })

  const submittedLanguageName = execution.submittedLanguageId
    ? (definitionFor(execution.submittedLanguageId)?.name ??
      remoteLanguages?.find((language) => language.id === execution.submittedLanguageId)?.name ??
      execution.submittedLanguageId)
    : null

  const ask = useCallback((request: ConfirmRequest, action: () => void) => {
    confirmAction.current = action
    setConfirmRequest(request)
  }, [])

  const acceptConfirm = useCallback(() => {
    const action = confirmAction.current
    confirmAction.current = null
    setConfirmRequest(null)
    action?.()
  }, [])

  const cancelConfirm = useCallback(() => {
    confirmAction.current = null
    setConfirmRequest(null)
  }, [])

  const run = useCallback(() => {
    setPanel('output')
    if (!activeLanguage.executable) {
      execution.report(`${activeLanguage.name} is coming soon. The execution service cannot run it yet.`)
      return
    }
    execution.run(activeLanguage.id, source)
  }, [activeLanguage, execution, source])

  const resetCode = useCallback(() => {
    const template = defaultSource(activeLanguage.id)
    if (source === template) return
    ask(
      {
        title: 'Reset to the template?',
        message: `This replaces the current ${activeLanguage.name} code with the default template.`,
        confirmLabel: 'Reset code',
      },
      () => updateDraft(activeLanguage.id, template),
    )
  }, [activeLanguage, ask, source, updateDraft])

  const uploadFile = useCallback(
    (file: File) => {
      void file.text().then(
        (text) => {
          if (text.includes('\0')) {
            execution.report('Code must be text without null characters.')
            setPanel('output')
            return
          }
          const detected = languageIdFromFileName(file.name)
          const targetId = detected ?? activeLanguage.id
          const targetName =
            definitionFor(targetId)?.name ??
            remoteLanguages?.find((language) => language.id === targetId)?.name ??
            targetId
          const template = defaultSource(targetId)
          const current = drafts[targetId] ?? template
          const normalized = text.length === 0 || text.endsWith('\n') ? text : `${text}\n`
          const apply = () => {
            if (detected) setLanguageId(detected)
            updateDraft(targetId, normalized)
            if (new TextEncoder().encode(text).length > MAX_SOURCE_BYTES) {
              execution.report(
                'The file is in the editor. It exceeds the 64 KB source limit, so a run will be rejected until it is smaller.',
              )
              setPanel('output')
            }
          }
          if (current !== template && current !== normalized) {
            ask(
              {
                title: 'Replace current code?',
                message: `${file.name} will replace the ${targetName} code in the editor.`,
                confirmLabel: 'Replace',
              },
              apply,
            )
            return
          }
          apply()
        },
        () => {
          execution.report('That file could not be read.')
          setPanel('output')
        },
      )
    },
    [activeLanguage.id, ask, drafts, execution, remoteLanguages, updateDraft],
  )

  const restoreEntry = useCallback(
    (entry: HistoryEntry) => {
      const template = defaultSource(entry.languageId)
      const current = drafts[entry.languageId] ?? template
      const apply = () => {
        setLanguageId(entry.languageId)
        updateDraft(entry.languageId, entry.code)
        setPanel('output')
      }
      if (current !== template && current !== entry.code) {
        ask(
          {
            title: 'Restore this run?',
            message: `This replaces the current ${entry.languageName} code with the saved execution.`,
            confirmLabel: 'Restore',
          },
          apply,
        )
        return
      }
      apply()
    },
    [ask, drafts, updateDraft],
  )

  const clearHistory = useCallback(() => {
    ask(
      {
        title: 'Clear execution history?',
        message: 'This removes the saved runs from this browser. The editor code stays as it is.',
        confirmLabel: 'Clear history',
      },
      clearHistoryEntries,
    )
  }, [ask, clearHistoryEntries])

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

  useEffect(() => {
    if (!editorExpanded) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      const target = event.target
      if (
        target instanceof Element &&
        target.closest('.editor-shell, textarea, input, select, dialog, .settings-panel')
      ) {
        return
      }
      setEditorExpanded(false)
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [editorExpanded])

  return (
    <div className="app">
      <a className="skip-link" href="#editor">
        Skip to editor
      </a>
      <Header
        connection={connection}
        languages={editorLanguages}
        languageId={activeLanguage.id}
        onLanguageChange={setLanguageId}
        languageDisabled={execution.running}
      />
      <SplitPane
        expanded={editorExpanded}
        leading={
          <section className="pane pane-editor" aria-label="Code editor">
            <EditorToolbar
              fileName={fileNameFor(activeLanguage.id)}
              languageId={activeLanguage.id}
              source={source}
              running={execution.running}
              canRun={activeLanguage.executable && source.trim().length > 0}
              executable={activeLanguage.executable}
              shortcut={shortcut}
              settings={settings}
              languageTabSize={activeLanguage.tabSize}
              editorExpanded={editorExpanded}
              onReset={resetCode}
              onRun={run}
              onUpload={uploadFile}
              onDownload={() => downloadText(fileNameFor(activeLanguage.id), source)}
              onSettingsChange={updateSettings}
              onToggleExpanded={() => setEditorExpanded((current) => !current)}
            />
            <CodeEditor
              languageId={activeLanguage.id}
              source={source}
              readOnly={execution.running}
              theme={settings.theme}
              fontSize={settings.fontSize}
              tabSize={tabSize}
              wordWrap={settings.wordWrap}
              minimap={settings.minimap}
              onChange={(value) => updateDraft(activeLanguage.id, value)}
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
            languageName={submittedLanguageName ?? activeLanguage.name}
            languageId={execution.submittedLanguageId ?? activeLanguage.id}
            shortcut={shortcut}
            panel={panel}
            historyCount={entries.length}
            heldInput={stdin.trim().length > 0}
            stdin={<StdinPanel value={stdin} onChange={setStdin} />}
            history={<HistoryPanel entries={entries} onRestore={restoreEntry} onClear={clearHistory} />}
            onClear={execution.clear}
            onPanelChange={setPanel}
          />
        }
      />
      <ResourceLimits languageId={activeLanguage.id} shortcut={shortcut} />
      <ConfirmDialog request={confirmRequest} onConfirm={acceptConfirm} onCancel={cancelConfirm} />
    </div>
  )
}
