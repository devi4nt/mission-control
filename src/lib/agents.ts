export const AGENT_COLORS: Record<string, string> = {
  main: 'var(--color-agent-glitch)',
  scout: 'var(--color-agent-scout)',
  recon: 'var(--color-agent-recon)',
  scribe: 'var(--color-agent-scribe)',
  mark: 'var(--color-agent-mark)',
  chip: 'var(--color-agent-chip)',
  canvas: 'var(--color-agent-canvas)',
}

export const AGENT_BG_CLASSES: Record<string, string> = {
  main: 'bg-agent-glitch/10',
  scout: 'bg-agent-scout/10',
  recon: 'bg-agent-recon/10',
  scribe: 'bg-agent-scribe/10',
  mark: 'bg-agent-mark/10',
  chip: 'bg-agent-chip/10',
  canvas: 'bg-agent-canvas/10',
}

export const AGENT_TEXT_CLASSES: Record<string, string> = {
  main: 'text-agent-glitch',
  scout: 'text-agent-scout',
  recon: 'text-agent-recon',
  scribe: 'text-agent-scribe',
  mark: 'text-agent-mark',
  chip: 'text-agent-chip',
  canvas: 'text-agent-canvas',
}

export const AGENT_BORDER_CLASSES: Record<string, string> = {
  main: 'border-agent-glitch/30',
  scout: 'border-agent-scout/30',
  recon: 'border-agent-recon/30',
  scribe: 'border-agent-scribe/30',
  mark: 'border-agent-mark/30',
  chip: 'border-agent-chip/30',
  canvas: 'border-agent-canvas/30',
}

export function formatRelativeTime(timestamp: number): string {
  const diff = Date.now() - timestamp
  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (seconds < 60) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  if (hours < 24) return `${hours}h ago`
  return `${days}d ago`
}

export function statusColor(status: string): string {
  switch (status) {
    case 'WORKING':
      return 'bg-status-working'
    case 'IDLE':
      return 'bg-status-idle'
    case 'OFFLINE':
      return 'bg-status-offline'
    default:
      return 'bg-status-idle'
  }
}

export function priorityColor(priority: string): string {
  switch (priority) {
    case 'high':
      return 'text-priority-high'
    case 'medium':
      return 'text-priority-medium'
    case 'low':
      return 'text-priority-low'
    default:
      return 'text-ink-muted'
  }
}
