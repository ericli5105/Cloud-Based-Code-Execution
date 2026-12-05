import type { BeforeMount } from '@monaco-editor/react'
import type { editor, Position } from 'monaco-editor'

const PYTHON_KEYWORDS = [
  'False',
  'None',
  'True',
  'and',
  'as',
  'assert',
  'async',
  'await',
  'break',
  'class',
  'continue',
  'def',
  'del',
  'elif',
  'else',
  'except',
  'finally',
  'for',
  'from',
  'global',
  'if',
  'import',
  'in',
  'is',
  'lambda',
  'nonlocal',
  'not',
  'or',
  'pass',
  'raise',
  'return',
  'try',
  'while',
  'with',
  'yield',
]

const PYTHON_BUILTINS = [
  'abs',
  'all',
  'any',
  'bool',
  'dict',
  'enumerate',
  'filter',
  'float',
  'input',
  'int',
  'isinstance',
  'len',
  'list',
  'map',
  'max',
  'min',
  'print',
  'range',
  'reversed',
  'round',
  'set',
  'sorted',
  'str',
  'sum',
  'tuple',
  'type',
  'zip',
]

let pythonCompletionRegistered = false

export const prepareMonaco: BeforeMount = (monaco) => {
  monaco.editor.defineTheme('cloudcode-dark', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'comment', foreground: '7d8796', fontStyle: 'italic' },
      { token: 'keyword', foreground: 'c792ea' },
      { token: 'string', foreground: 'c3e88d' },
      { token: 'number', foreground: 'f78c6c' },
      { token: 'type', foreground: '82aaff' },
      { token: 'delimiter', foreground: 'a7b1c2' },
    ],
    colors: {
      'editor.background': '#0e131a',
      'editor.foreground': '#e7ecf3',
      'editorLineNumber.foreground': '#525b6b',
      'editorLineNumber.activeForeground': '#c5cad3',
      'editor.lineHighlightBackground': '#171e28',
      'editor.selectionBackground': '#2b4c7e',
      'editor.inactiveSelectionBackground': '#24344d',
      'editorCursor.foreground': '#8eb6ff',
      'editorGutter.background': '#0e131a',
      'editorWidget.background': '#1b222d',
      'editorWidget.border': '#2d3646',
      'editorSuggestWidget.background': '#1b222d',
      'editorSuggestWidget.border': '#2d3646',
      'editorSuggestWidget.foreground': '#e7ecf3',
      'editorSuggestWidget.selectedBackground': '#2a3850',
      'editorSuggestWidget.highlightForeground': '#8eb6ff',
      'editorHoverWidget.background': '#1b222d',
      'editorHoverWidget.border': '#2d3646',
      'scrollbarSlider.background': '#3a445488',
      'scrollbarSlider.hoverBackground': '#4c586aaa',
    },
  })

  monaco.editor.defineTheme('cloudcode-light', {
    base: 'vs',
    inherit: true,
    rules: [
      { token: 'comment', foreground: '6d7c8c', fontStyle: 'italic' },
      { token: 'keyword', foreground: '7c3aed' },
      { token: 'string', foreground: '1f7a4d' },
      { token: 'number', foreground: 'b45309' },
      { token: 'type', foreground: '1d6fdb' },
      { token: 'delimiter', foreground: '4d5d6e' },
    ],
    colors: {
      'editor.background': '#fbfcfd',
      'editor.foreground': '#15202b',
      'editorLineNumber.foreground': '#8b97a6',
      'editorLineNumber.activeForeground': '#15202b',
      'editor.lineHighlightBackground': '#eef2f6',
      'editor.selectionBackground': '#c9defc',
      'editor.inactiveSelectionBackground': '#e4edf8',
      'editorCursor.foreground': '#1d6fdb',
      'editorGutter.background': '#fbfcfd',
      'editorWidget.background': '#ffffff',
      'editorWidget.border': '#d5dde6',
      'editorSuggestWidget.background': '#ffffff',
      'editorSuggestWidget.border': '#d5dde6',
      'editorSuggestWidget.foreground': '#15202b',
      'editorSuggestWidget.selectedBackground': '#e7f0ff',
      'editorSuggestWidget.highlightForeground': '#1d6fdb',
      'editorHoverWidget.background': '#ffffff',
      'editorHoverWidget.border': '#d5dde6',
      'scrollbarSlider.background': '#c5ced8aa',
      'scrollbarSlider.hoverBackground': '#b4c0cc',
    },
  })

  if (pythonCompletionRegistered) return
  pythonCompletionRegistered = true

  monaco.languages.registerCompletionItemProvider('python', {
    provideCompletionItems(model: editor.ITextModel, position: Position) {
      const word = model.getWordUntilPosition(position)
      const prefix = word.word.toLowerCase()
      const range = {
        startLineNumber: position.lineNumber,
        endLineNumber: position.lineNumber,
        startColumn: word.startColumn,
        endColumn: word.endColumn,
      }
      const keywords = PYTHON_KEYWORDS.filter((keyword) => keyword.toLowerCase().startsWith(prefix))
      const builtins = PYTHON_BUILTINS.filter((builtin) => builtin.toLowerCase().startsWith(prefix))
      return {
        suggestions: [
          ...keywords.map((keyword) => ({
            label: keyword,
            kind: monaco.languages.CompletionItemKind.Keyword,
            insertText: keyword,
            range,
          })),
          ...builtins.map((builtin) => ({
            label: builtin,
            kind: monaco.languages.CompletionItemKind.Function,
            insertText: builtin,
            range,
          })),
        ],
      }
    },
  })
}
