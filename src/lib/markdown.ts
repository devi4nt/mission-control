/**
 * Lightweight markdown-to-HTML renderer.
 * Handles: headings, bold, italic, inline code, code blocks, links, lists, paragraphs.
 * Output is sanitized (no raw HTML pass-through).
 */
export function renderMarkdown(md: string): string {
  const escape = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

  const lines = md.split('\n')
  const out: string[] = []
  let i = 0
  let inList = false

  const inlineFormat = (line: string): string => {
    let s = escape(line)
    // code spans
    s = s.replace(/`([^`]+)`/g, '<code class="text-[11px] bg-cream-dark px-1 py-0.5 rounded font-mono">$1</code>')
    // bold
    s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    // italic
    s = s.replace(/\*(.+?)\*/g, '<em>$1</em>')
    // links
    s = s.replace(
      /\[([^\]]+)\]\(([^)]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener" class="text-agent-recon underline underline-offset-2 hover:text-agent-recon/70">$1</a>'
    )
    return s
  }

  while (i < lines.length) {
    const line = lines[i]

    // Code block
    if (line.startsWith('```')) {
      if (inList) { out.push('</ul>'); inList = false }
      const codeLines: string[] = []
      i++
      while (i < lines.length && !lines[i].startsWith('```')) {
        codeLines.push(escape(lines[i]))
        i++
      }
      i++ // skip closing ```
      out.push(`<pre class="bg-ink text-cream text-xs p-3 rounded-lg overflow-x-auto font-mono my-2"><code>${codeLines.join('\n')}</code></pre>`)
      continue
    }

    // Headings
    const headingMatch = line.match(/^(#{1,3})\s+(.+)$/)
    if (headingMatch) {
      if (inList) { out.push('</ul>'); inList = false }
      const level = headingMatch[1].length
      const sizes = ['text-base font-bold', 'text-sm font-bold', 'text-xs font-semibold uppercase tracking-wider text-ink-muted']
      out.push(`<h${level + 1} class="${sizes[level - 1]} mt-3 mb-1">${inlineFormat(headingMatch[2])}</h${level + 1}>`)
      i++
      continue
    }

    // Unordered list
    if (line.match(/^[\-\*]\s+/)) {
      if (!inList) { out.push('<ul class="space-y-0.5 my-1">'); inList = true }
      out.push(`<li class="flex gap-1.5 text-sm text-ink-light"><span class="text-ink-muted shrink-0">&bull;</span><span>${inlineFormat(line.replace(/^[\-\*]\s+/, ''))}</span></li>`)
      i++
      continue
    }

    // Ordered list
    const olMatch = line.match(/^(\d+)\.\s+(.+)$/)
    if (olMatch) {
      if (!inList) { out.push('<ol class="space-y-0.5 my-1">'); inList = true }
      out.push(`<li class="flex gap-1.5 text-sm text-ink-light"><span class="text-ink-muted shrink-0">${escape(olMatch[1])}.</span><span>${inlineFormat(olMatch[2])}</span></li>`)
      i++
      continue
    }

    // Close list if we hit a non-list line
    if (inList) {
      out.push('</ul>')
      inList = false
    }

    // Empty line
    if (line.trim() === '') {
      i++
      continue
    }

    // Paragraph
    out.push(`<p class="text-sm text-ink-light leading-relaxed my-1.5">${inlineFormat(line)}</p>`)
    i++
  }

  if (inList) out.push('</ul>')
  return out.join('\n')
}
