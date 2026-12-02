import { loader } from '@monaco-editor/react'
import * as monaco from 'monaco-editor'
import editorWorker from 'monaco-editor/editor/editor.worker?worker'
import cssWorker from 'monaco-editor/language/css/css.worker?worker'
import htmlWorker from 'monaco-editor/language/html/html.worker?worker'
import jsonWorker from 'monaco-editor/language/json/json.worker?worker'
import tsWorker from 'monaco-editor/language/typescript/ts.worker?worker'

function createWorker(label: string): Worker {
  if (label === 'json') return new jsonWorker()
  if (label === 'css' || label === 'scss' || label === 'less') return new cssWorker()
  if (label === 'html' || label === 'handlebars' || label === 'razor') return new htmlWorker()
  if (label === 'typescript' || label === 'javascript') return new tsWorker()
  return new editorWorker()
}

globalThis.MonacoEnvironment = {
  getWorker(workerId: string, label: string) {
    return createWorker(label || workerId)
  },
}

monaco.typescript.javascriptDefaults.setCompilerOptions({
  target: monaco.typescript.ScriptTarget.ESNext,
  allowNonTsExtensions: true,
  allowJs: true,
})
monaco.typescript.javascriptDefaults.setDiagnosticsOptions({
  noSemanticValidation: false,
  noSyntaxValidation: false,
})
monaco.typescript.javascriptDefaults.setEagerModelSync(true)

monaco.typescript.typescriptDefaults.setCompilerOptions({
  target: monaco.typescript.ScriptTarget.ESNext,
  allowNonTsExtensions: true,
  allowJs: true,
})
monaco.typescript.typescriptDefaults.setDiagnosticsOptions({
  noSemanticValidation: false,
  noSyntaxValidation: false,
})
monaco.typescript.typescriptDefaults.setEagerModelSync(true)

loader.config({ monaco })
