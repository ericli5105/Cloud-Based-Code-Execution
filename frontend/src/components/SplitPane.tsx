import { useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import './SplitPane.css'

type SplitPaneProps = {
  leading: ReactNode
  trailing: ReactNode
  expanded?: boolean
}

function clamp(value: number): number {
  return Math.min(72, Math.max(28, value))
}

export default function SplitPane({ leading, trailing, expanded = false }: SplitPaneProps) {
  const [ratio, setRatio] = useState(58)
  const style = {
    '--editor-span': `${ratio}fr`,
    '--output-span': `${100 - ratio}fr`,
  } as CSSProperties

  function updateFromClientX(clientX: number, frame: HTMLDivElement) {
    const bounds = frame.getBoundingClientRect()
    if (bounds.width <= 0) return
    const percent = ((clientX - bounds.left) / bounds.width) * 100
    setRatio(clamp(percent))
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
    const frame = event.currentTarget.parentElement
    if (!(frame instanceof HTMLDivElement)) return
    updateFromClientX(event.clientX, frame)
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight' && event.key !== 'Home') return
    event.preventDefault()
    if (event.key === 'Home') {
      setRatio(58)
      return
    }
    const step = event.shiftKey ? 8 : 3
    const direction = event.key === 'ArrowLeft' ? -1 : 1
    setRatio((current) => clamp(current + direction * step))
  }

  return (
    <div className={expanded ? 'split is-expanded' : 'split'} style={style}>
      <div className="split-leading">{leading}</div>
      <div
        className="split-handle"
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize editor and output"
        aria-valuemin={28}
        aria-valuemax={72}
        aria-valuenow={Math.round(ratio)}
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onDoubleClick={() => setRatio(58)}
        onKeyDown={handleKeyDown}
      />
      <div className="split-trailing">{trailing}</div>
    </div>
  )
}
