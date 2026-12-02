export type ColorTheme = 'dark' | 'light'

export type EditorSettings = {
  theme: ColorTheme
  fontSize: number
  tabSize: 2 | 4 | 8 | null
  wordWrap: boolean
  minimap: boolean
}

export const DEFAULT_EDITOR_SETTINGS: EditorSettings = {
  theme: 'dark',
  fontSize: 14,
  tabSize: null,
  wordWrap: false,
  minimap: false,
}

export const MIN_FONT_SIZE = 12
export const MAX_FONT_SIZE = 24
