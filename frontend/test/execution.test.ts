import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildEditorLanguages, defaultSource, monacoLanguageId } from '../src/constants/examples.ts'
import { clientTimeoutMs, sandboxLimitsFor, sandboxProfile } from '../src/constants/sandbox.ts'
import { describeStatus, displayStderr } from '../src/constants/status.ts'
import { executeRequestBody } from '../src/services/api.ts'

const SUPPORTED = [
  { id: 'python', name: 'Python' },
  { id: 'javascript', name: 'JavaScript' },
  { id: 'typescript', name: 'TypeScript' },
  { id: 'java', name: 'Java' },
  { id: 'c', name: 'C' },
  { id: 'cpp', name: 'C++' },
  { id: 'go', name: 'Go' },
  { id: 'rust', name: 'Rust' },
]

test('languages returned by the API are executable and are not marked coming soon', () => {
  const languages = buildEditorLanguages(SUPPORTED)
  assert.deepEqual(
    languages.map((language) => language.id),
    SUPPORTED.map((language) => language.id),
  )
  assert.equal(
    languages.every((language) => language.executable),
    true,
  )
})

test('a language omitted by the API stays unavailable', () => {
  const languages = buildEditorLanguages([{ id: 'python', name: 'Python' }])
  const rust = languages.find((language) => language.id === 'rust')
  const python = languages.find((language) => language.id === 'python')
  assert.equal(python?.executable, true)
  assert.equal(rust?.executable, false)
})

test('every editor language has highlighting and a runnable template', () => {
  const monacoIds = ['python', 'javascript', 'typescript', 'java', 'c', 'cpp', 'go', 'rust']
  for (const id of monacoIds) {
    assert.equal(monacoLanguageId(id), id)
    assert.equal(defaultSource(id).endsWith('\n'), true)
    assert.equal(defaultSource(id).trim().length > 0, true)
  }
  assert.match(defaultSource('java'), /^public class Main\b/m)
})

test('sandbox limits follow the selected language', () => {
  const expected = [
    ['python', 128, 5, false],
    ['javascript', 128, 5, false],
    ['typescript', 256, 5, false],
    ['java', 512, 20, true],
    ['c', 256, 15, true],
    ['cpp', 512, 20, true],
    ['go', 768, 90, true],
    ['rust', 512, 30, true],
  ] as const

  for (const [id, memory, timeout, compiles] of expected) {
    const profile = sandboxProfile(id)
    assert.equal(profile.memoryMiB, memory)
    assert.equal(profile.timeoutSeconds, timeout)
    assert.equal(profile.compiles, compiles)
    const limits = sandboxLimitsFor(id)
    assert.equal(limits.find((limit) => limit.id === 'memory')?.label, `${memory} MiB`)
    assert.equal(limits.find((limit) => limit.id === 'timeout')?.label, `${timeout}-second timeout`)
    assert.equal(limits.find((limit) => limit.id === 'cpu')?.label, '0.5 CPU core')
    assert.equal(limits.find((limit) => limit.id === 'network')?.label, 'Network access disabled')
  }
})

test('the client waits through Go execution plus setup and cleanup', () => {
  assert.equal(clientTimeoutMs('go') > 90_000, true)
  assert.equal(clientTimeoutMs('python'), 50_000)
  assert.equal(clientTimeoutMs('rust'), 75_000)
})

test('execution requests contain only language and code', () => {
  assert.deepEqual(Object.keys(executeRequestBody('go', 'package main\n')), ['language', 'code'])
})

test('statuses keep the backend vocabulary', () => {
  const success = describeStatus('success', {
    stderr: '(node:1) ExperimentalWarning: Type Stripping is an experimental feature and might change at any time',
  })
  assert.equal(success.label, 'Success')
  assert.equal(success.tone, 'success')

  const compiled = describeStatus('runtime_error', {
    stderr: 'Main.java:3: error: cannot find symbol',
  })
  assert.equal(compiled.label, 'Compilation error')
  assert.match(compiled.detail, /runtime_error/)

  const runtime = describeStatus('runtime_error', { stderr: 'ZeroDivisionError: division by zero' })
  assert.equal(runtime.label, 'Runtime error')
  assert.equal(runtime.tone, 'danger')

  const timedOut = describeStatus('timeout', { timeoutSeconds: 90 })
  assert.equal(timedOut.label, 'Timed out')
  assert.match(timedOut.detail, /90-second/)

  assert.equal(describeStatus('output_limit').label, 'Output limit')
  assert.equal(describeStatus('unavailable').tone, 'warning')
})

test('TypeScript experimental warnings do not remain on a successful result', () => {
  const stderr = [
    'Hello, CloudCode!',
    '(node:7) ExperimentalWarning: Type Stripping is an experimental feature and might change at any time',
    '(Use `node --trace-warnings ...` to show where the warning was created)',
    'still here',
  ].join('\n')
  assert.equal(displayStderr('success', stderr), 'Hello, CloudCode!\nstill here')
  assert.match(displayStderr('runtime_error', stderr), /ExperimentalWarning/)
})
