import type { LanguageOption } from '../types/api.ts'

export type LanguageDefinition = {
  id: string
  name: string
  monaco: string
  extension: string
  tabSize: number
  template: string
}

export type EditorLanguage = LanguageDefinition & {
  executable: boolean
}

export const FALLBACK_LANGUAGES: LanguageOption[] = [
  { id: 'python', name: 'Python' },
  { id: 'javascript', name: 'JavaScript' },
]

export const UPLOAD_ACCEPT = '.py,.js,.mjs,.cjs,.ts,.java,.c,.h,.cpp,.cc,.cxx,.hpp,.go,.rs,.txt'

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

const TYPESCRIPT_SOURCE = `
// CloudCode sandbox
function greet(name: string): string {
  return \`Hello, \${name}!\`;
}

function squares(limit: number): void {
  for (let number = 1; number <= limit; number += 1) {
    console.log(\`\${number} squared = \${number * number}\`);
  }
}

console.log(greet("CloudCode"));
squares(3);
`

const JAVA_SOURCE = `
public class Main {
    public static void main(String[] args) {
        System.out.println(greet("CloudCode"));
    }

    static String greet(String name) {
        return "Hello, " + name + "!";
    }
}
`

const C_SOURCE = `
#include <stdio.h>

static const char *greet(const char *name) {
    static char message[64];
    snprintf(message, sizeof message, "Hello, %s!", name);
    return message;
}

int main(void) {
    printf("%s\\n", greet("CloudCode"));
    return 0;
}
`

const CPP_SOURCE = `
#include <iostream>
#include <string>

std::string greet(const std::string& name) {
    return "Hello, " + name + "!";
}

int main() {
    std::cout << greet("CloudCode") << '\\n';
    return 0;
}
`

const GO_SOURCE = `
package main

import "fmt"

func greet(name string) string {
    return fmt.Sprintf("Hello, %s!", name)
}

func main() {
    fmt.Println(greet("CloudCode"))
}
`

const RUST_SOURCE = `
fn greet(name: &str) -> String {
    format!("Hello, {name}!")
}

fn main() {
    println!("{}", greet("CloudCode"));
}
`

function withTrailingNewline(source: string): string {
  return `${source.trim()}\n`
}

export const LANGUAGE_CATALOG: LanguageDefinition[] = [
  { id: 'python', name: 'Python', monaco: 'python', extension: 'py', tabSize: 4, template: withTrailingNewline(PYTHON_SOURCE) },
  { id: 'javascript', name: 'JavaScript', monaco: 'javascript', extension: 'js', tabSize: 2, template: withTrailingNewline(JAVASCRIPT_SOURCE) },
  { id: 'typescript', name: 'TypeScript', monaco: 'typescript', extension: 'ts', tabSize: 2, template: withTrailingNewline(TYPESCRIPT_SOURCE) },
  { id: 'java', name: 'Java', monaco: 'java', extension: 'java', tabSize: 4, template: withTrailingNewline(JAVA_SOURCE) },
  { id: 'c', name: 'C', monaco: 'c', extension: 'c', tabSize: 4, template: withTrailingNewline(C_SOURCE) },
  { id: 'cpp', name: 'C++', monaco: 'cpp', extension: 'cpp', tabSize: 4, template: withTrailingNewline(CPP_SOURCE) },
  { id: 'go', name: 'Go', monaco: 'go', extension: 'go', tabSize: 4, template: withTrailingNewline(GO_SOURCE) },
  { id: 'rust', name: 'Rust', monaco: 'rust', extension: 'rs', tabSize: 4, template: withTrailingNewline(RUST_SOURCE) },
]

const EXTENSIONS: Record<string, string> = {
  py: 'python',
  js: 'javascript',
  mjs: 'javascript',
  cjs: 'javascript',
  ts: 'typescript',
  java: 'java',
  c: 'c',
  h: 'c',
  cpp: 'cpp',
  cc: 'cpp',
  cxx: 'cpp',
  hpp: 'cpp',
  go: 'go',
  rs: 'rust',
}

export function definitionFor(languageId: string): LanguageDefinition | undefined {
  return LANGUAGE_CATALOG.find((language) => language.id === languageId)
}

export function defaultSource(languageId: string): string {
  return definitionFor(languageId)?.template ?? `// Write ${languageId} here.\n`
}

export function templateDrafts(): Record<string, string> {
  const drafts: Record<string, string> = {}
  for (const language of LANGUAGE_CATALOG) drafts[language.id] = language.template
  return drafts
}

export function fileNameFor(languageId: string): string {
  const definition = definitionFor(languageId)
  if (!definition) return 'main.txt'
  if (definition.id === 'java') return `Main.${definition.extension}`
  return `main.${definition.extension}`
}

export function monacoLanguageId(languageId: string): string {
  return definitionFor(languageId)?.monaco ?? 'plaintext'
}

export function languageIdFromFileName(fileName: string): string | null {
  const extension = fileName.split('.').pop()?.toLowerCase() ?? ''
  return EXTENSIONS[extension] ?? null
}

export function buildEditorLanguages(remote: LanguageOption[] | null): EditorLanguage[] {
  const executableIds = new Set((remote ?? FALLBACK_LANGUAGES).map((language) => language.id))
  const known = new Set(LANGUAGE_CATALOG.map((language) => language.id))
  const catalog = LANGUAGE_CATALOG.map((language) => ({
    ...language,
    executable: executableIds.has(language.id),
  }))
  const extras = (remote ?? [])
    .filter((language) => !known.has(language.id))
    .map((language) => ({
      id: language.id,
      name: language.name,
      monaco: 'plaintext',
      extension: 'txt',
      tabSize: 4,
      template: defaultSource(language.id),
      executable: true,
    }))
  return [...catalog, ...extras]
}
