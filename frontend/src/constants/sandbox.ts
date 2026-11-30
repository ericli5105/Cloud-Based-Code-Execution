export const SANDBOX_LIMITS = [
  {
    id: 'memory',
    label: '128 MB RAM',
    detail: 'Each run is limited to 128 MB of memory.',
  },
  {
    id: 'cpu',
    label: '0.5 CPU core',
    detail: 'Each run is limited to 0.5 CPU core.',
  },
  {
    id: 'timeout',
    label: '5-second timeout',
    detail: 'Runs are stopped after 5 seconds.',
  },
  {
    id: 'network',
    label: 'Network access disabled',
    detail: 'Sandbox network access is disabled.',
  },
] as const

export type SandboxLimitId = (typeof SANDBOX_LIMITS)[number]['id']
