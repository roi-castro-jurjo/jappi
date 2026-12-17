import { useRef, useState, type PointerEvent, type ReactNode } from 'react'
import './FloatingWindow.css'

interface FloatingWindowProps {
  title: string
  closeLabel: string
  onClose: () => void
  children: ReactNode
}

interface Point {
  x: number
  y: number
}

function clamp(value: number, max: number): number {
  return Math.min(Math.max(value, 0), Math.max(max, 0))
}

export function FloatingWindow({ title, closeLabel, onClose, children }: FloatingWindowProps) {
  const windowRef = useRef<HTMLElement>(null)
  const grab = useRef<Point | null>(null)
  const [position, setPosition] = useState<Point | null>(null)

  function startDrag(event: PointerEvent<HTMLElement>) {
    if (event.target instanceof Element && event.target.closest('button')) return
    const box = windowRef.current?.getBoundingClientRect()
    if (!box) return
    grab.current = { x: event.clientX - box.left, y: event.clientY - box.top }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function drag(event: PointerEvent<HTMLElement>) {
    const panel = windowRef.current
    const area = panel?.offsetParent
    if (!grab.current || !panel || !area) return
    const bounds = area.getBoundingClientRect()
    setPosition({
      x: clamp(event.clientX - grab.current.x - bounds.left, bounds.width - panel.offsetWidth),
      y: clamp(event.clientY - grab.current.y - bounds.top, bounds.height - panel.offsetHeight),
    })
  }

  function endDrag() {
    grab.current = null
  }

  return (
    <section
      ref={windowRef}
      className="floating-window box"
      aria-label={title}
      style={position ? { left: position.x, top: position.y, right: 'auto' } : undefined}
    >
      <header
        className="floating-window-header"
        onPointerDown={startDrag}
        onPointerMove={drag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <strong>{title}</strong>
        <button className="icon-button" aria-label={closeLabel} title={closeLabel} onClick={onClose}>
          ✕
        </button>
      </header>
      <div className="floating-window-body">{children}</div>
    </section>
  )
}
