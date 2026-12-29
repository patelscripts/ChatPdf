import { useState } from 'react'
import { IconCheck } from './Icons'

const KEYWORDS = new Set([
  'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'do',
  'switch', 'case', 'break', 'continue', 'try', 'catch', 'finally', 'throw', 'new',
  'class', 'extends', 'import', 'export', 'from', 'default', 'async', 'await',
  'true', 'false', 'null', 'undefined', 'this', 'typeof', 'instanceof', 'in', 'of',
  'def', 'elif', 'lambda', 'yield', 'with', 'as', 'pass', 'None', 'True', 'False',
  'and', 'or', 'not', 'public', 'private', 'static', 'void', 'int', 'float', 'double',
  'string', 'boolean', 'struct', 'interface', 'type', 'enum', 'SELECT', 'FROM',
  'WHERE', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'JOIN', 'ON',
  'ORDER', 'BY', 'GROUP', 'LIMIT', 'CREATE', 'TABLE', 'DROP', 'ALTER', 'require',
  'module', 'exports',
])

const TOKEN_REGEX =
  /(\/\/.*$|#.*$|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b(?=\s*\()|\b[A-Za-z_][A-Za-z0-9_]*\b)/gm

function highlightCode(code) {
  const parts = []
  let lastIndex = 0

  code.replace(TOKEN_REGEX, (match, _token, offset) => {
    if (offset > lastIndex) {
      parts.push(code.slice(lastIndex, offset))
    }

    if (match.startsWith('//') || match.startsWith('/*') || match.startsWith('#')) {
      parts.push(
        <span key={offset} className="tok-comment">
          {match}
        </span>,
      )
    } else if (match.startsWith('"') || match.startsWith("'") || match.startsWith('`')) {
      parts.push(
        <span key={offset} className="tok-string">
          {match}
        </span>,
      )
    } else if (/^\d/.test(match)) {
      parts.push(
        <span key={offset} className="tok-number">
          {match}
        </span>,
      )
    } else if (KEYWORDS.has(match)) {
      parts.push(
        <span key={offset} className="tok-keyword">
          {match}
        </span>,
      )
    } else {
      const nextChar = code[offset + match.length]
      const rest = code.slice(offset + match.length)
      if (nextChar === '(' || /^\s+\(/.test(rest)) {
        parts.push(
          <span key={offset} className="tok-fn">
            {match}
          </span>,
        )
      } else {
        parts.push(match)
      }
    }

    lastIndex = offset + match.length
    return match
  })

  if (lastIndex < code.length) {
    parts.push(code.slice(lastIndex))
  }

  return parts
}

function CodeBlock({ language, code }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      // Clipboard blocked
    }
  }

  return (
    <div className="code-block my-2.5 overflow-hidden rounded-xl border border-slate-700/70 bg-[#0d1117] text-slate-100">
      <div className="flex items-center justify-between border-b border-slate-700/60 bg-slate-900/90 px-3 py-1.5 text-[11px]">
        <span className="font-mono font-medium uppercase tracking-wide text-slate-400">
          {language || 'code'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
        >
          {copied ? (
            <>
              <IconCheck className="h-3 w-3 text-emerald-400" />
              <span>Copied</span>
            </>
          ) : (
            <span>Copy</span>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-3 font-mono text-xs leading-relaxed">
        <code>{highlightCode(code)}</code>
      </pre>
    </div>
  )
}

function renderInline(text, keyPrefix) {
  const inlineRegex =
    /(`[^`]+`|\*\*[^*]+\*\*|__[^_]+__|\*[^*\n]+\*)/g
  const nodes = []
  let lastIndex = 0
  let match

  while ((match = inlineRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index).replace(/\*+/g, ''))
    }

    const token = match[0]
    const key = `${keyPrefix}-${match.index}`

    if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={key}
          className="rounded-md border border-line bg-surface-subtle px-1.5 py-0.5 font-mono text-[0.82em] font-medium text-brand"
        >
          {token.slice(1, -1)}
        </code>,
      )
    } else if (
      (token.startsWith('**') && token.endsWith('**')) ||
      (token.startsWith('__') && token.endsWith('__'))
    ) {
      nodes.push(
        <strong key={key} className="font-semibold text-ink">
          {token.slice(2, -2)}
        </strong>,
      )
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <em key={key} className="italic">
          {token.slice(1, -1)}
        </em>,
      )
    }

    lastIndex = match.index + token.length
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex).replace(/\*+/g, ''))
  }

  return nodes
}

function renderTextSegment(segment, segmentKey) {
  const lines = segment.split('\n')
  const elements = []
  let i = 0

  while (i < lines.length) {
    const rawLine = lines[i]
    const trimmed = rawLine.trim()

    if (!trimmed) {
      i += 1
      continue
    }

    // Headings (#, ##, ###)
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/)
    if (headingMatch) {
      elements.push(
        <p key={`${segmentKey}-h-${i}`} className="mt-2 font-display text-sm font-bold text-ink first:mt-0">
          {renderInline(headingMatch[2], `${segmentKey}-h-${i}`)}
        </p>,
      )
      i += 1
      continue
    }

    // Bullet list (* or -)
    if (/^[-*•]\s+/.test(trimmed)) {
      const items = []
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        const content = lines[i].trim().replace(/^[-*•]\s+/, '')
        items.push(
          <li key={`${segmentKey}-ul-${i}`} className="pl-0.5">
            {renderInline(content, `${segmentKey}-ul-${i}`)}
          </li>,
        )
        i += 1
      }
      elements.push(
        <ul key={`${segmentKey}-list-${i}`} className="list-disc space-y-1 pl-5 text-ink-secondary">
          {items}
        </ul>,
      )
      continue
    }

    // Numbered list (1. 2. ...)
    if (/^\d+[.)]\s+/.test(trimmed)) {
      const items = []
      while (i < lines.length && /^\d+[.)]\s+/.test(lines[i].trim())) {
        const content = lines[i].trim().replace(/^\d+[.)]\s+/, '')
        items.push(
          <li key={`${segmentKey}-ol-${i}`} className="pl-0.5">
            {renderInline(content, `${segmentKey}-ol-${i}`)}
          </li>,
        )
        i += 1
      }
      elements.push(
        <ol key={`${segmentKey}-olist-${i}`} className="list-decimal space-y-1 pl-5 text-ink-secondary">
          {items}
        </ol>,
      )
      continue
    }

    // Normal paragraph
    elements.push(
      <p key={`${segmentKey}-p-${i}`} className="leading-relaxed text-ink">
        {renderInline(trimmed, `${segmentKey}-p-${i}`)}
      </p>,
    )
    i += 1
  }

  return elements
}

export function ChatMessage({ text }) {
  const safeText = typeof text === 'string' ? text : String(text || '')
  const codeBlockRegex = /```([a-zA-Z0-9_+-]*)\n?([\s\S]*?)```/g
  const blocks = []
  let lastIndex = 0
  let match

  while ((match = codeBlockRegex.exec(safeText)) !== null) {
    if (match.index > lastIndex) {
      blocks.push(
        ...renderTextSegment(safeText.slice(lastIndex, match.index), `seg-${lastIndex}`),
      )
    }

    blocks.push(
      <CodeBlock
        key={`code-${match.index}`}
        language={match[1]}
        code={match[2].replace(/\n$/, '')}
      />,
    )

    lastIndex = match.index + match[0].length
  }

  if (lastIndex < safeText.length) {
    blocks.push(...renderTextSegment(safeText.slice(lastIndex), `seg-${lastIndex}`))
  }

  return <div className="space-y-2">{blocks}</div>
}
