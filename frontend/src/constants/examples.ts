import type { LanguageOption } from '../types/api.ts'

export const FALLBACK_LANGUAGES: LanguageOption[] = [
  { id: 'python', name: 'Python' },
  { id: 'javascript', name: 'JavaScript' },
]

const PYTHON_SOURCE = `
# CloudCode sandbox
def greet(name: str) -> str:
    return f"Hello, {name}!"


def squares(limit: int) -> None:
    for number in range(1, limit + 1):
        print(f"{number} squared = {number * number}")


print(greet("CloudCode"))
squares(3)
`

const JAVASCRIPT_SOURCE = `
// CloudCode sandbox
function greet(name) {
  return \`Hello, \${name}!\`;
}

function squares(limit) {
  for (let number = 1; number <= limit; number += 1) {
    console.log(\`\${number} squared = \${number * number}\`);
  }
}

console.log(greet("CloudCode"));
squares(3);
`

function withTrailingNewline(source: string): string {
  return `${source.trim()}\n`
}

export function defaultSource(languageId: string): string {
  if (languageId === 'python') return withTrailingNewline(PYTHON_SOURCE)
  if (languageId === 'javascript') return withTrailingNewline(JAVASCRIPT_SOURCE)
  return `// Write ${languageId} here.\n`
}

export function initialDrafts(): Record<string, string> {
  return {
    python: defaultSource('python'),
    javascript: defaultSource('javascript'),
  }
}

export function fileNameFor(languageId: string): string {
  if (languageId === 'python') return 'main.py'
  if (languageId === 'javascript') return 'main.js'
  return 'main.txt'
}

export function monacoLanguageId(languageId: string): string {
  if (languageId === 'python' || languageId === 'javascript') return languageId
  return 'plaintext'
}
