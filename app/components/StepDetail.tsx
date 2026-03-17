'use client'

import { useEffect, useState } from 'react'
import { AnimationPhase } from './Pipeline'

export interface ParsedUrl {
  scheme: string
  domain: string
  path: string
  query: string
}

interface StepDetailProps {
  phase: AnimationPhase
  parsedUrl: ParsedUrl | null
  resolvedIp: string | null
  isCacheHit: boolean
}

export default function StepDetail({ phase, parsedUrl, resolvedIp, isCacheHit }: StepDetailProps) {
  if (phase === 'idle') return renderIdle()
  if (phase === 'url-parsing') return renderUrlParsing(parsedUrl)
  if (phase.startsWith('dns-')) return renderDns(phase, resolvedIp, isCacheHit)
  if (phase.startsWith('tcp-')) return renderTcp(phase)
  if (phase === 'http-request') return renderHttpRequest(parsedUrl)
  if (phase === 'http-processing' || phase === 'http-response') return renderServerResponse(phase, parsedUrl)
  if (phase === 'rendering') return renderBrowserRender()
  if (phase === 'complete') return renderComplete(parsedUrl, resolvedIp)
  return null
}

function renderIdle() {
  return (
    <div className="detail-panel idle-panel">
      <div className="idle-content">
        <div className="idle-icon">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.5">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 6v6l4 2" />
          </svg>
        </div>
        <p className="idle-text">Enter a URL above and press Go to visualize the journey</p>
      </div>
    </div>
  )
}

function renderUrlParsing(parsedUrl: ParsedUrl | null) {
  if (!parsedUrl) return null

  const parts = [
    { label: 'Scheme', value: parsedUrl.scheme, color: 'var(--color-url-parse)', show: true },
    { label: 'Domain', value: parsedUrl.domain, color: 'var(--color-dns)', show: true },
    { label: 'Path', value: parsedUrl.path, color: 'var(--color-tcp)', show: parsedUrl.path !== '/' },
    { label: 'Query', value: parsedUrl.query, color: 'var(--color-http)', show: parsedUrl.query !== '' },
  ].filter(p => p.show)

  return (
    <div className="detail-panel" key="url-parsing">
      <div className="url-parse-visual">
        <div className="url-full-display">
          {parts.map((part, i) => (
            <span key={part.label} className="url-part" style={{ '--part-color': part.color, animationDelay: `${i * 0.15}s` } as React.CSSProperties}>
              {part.value}
            </span>
          ))}
        </div>
        <div className="url-labels">
          {parts.map((part, i) => (
            <span key={part.label} className="url-part-label" style={{ '--part-color': part.color, animationDelay: `${0.3 + i * 0.15}s` } as React.CSSProperties}>
              {part.label}
            </span>
          ))}
        </div>
      </div>
      <div className="step-explanation" style={{ '--accent': 'var(--color-url-parse)' } as React.CSSProperties}>
        The browser breaks down the URL into components: <strong>scheme</strong> (protocol to use),
        <strong> domain</strong> (which server to contact){parsedUrl.path !== '/' && <>, <strong>path</strong> (which resource to fetch)</>}{parsedUrl.query && <>, and <strong>query</strong> (parameters)</>}.
      </div>
    </div>
  )
}

function renderDns(phase: AnimationPhase, resolvedIp: string | null, isCacheHit: boolean) {
  const cacheLayers = ['Browser Cache', 'OS Cache', 'Router Cache', 'ISP Cache']
  const dnsHierarchy = ['Root DNS', 'TLD Server', 'Auth Server']

  const showCacheLayers = ['dns-checking', 'dns-cache-hit', 'dns-cache-miss'].includes(phase)
  const showResolving = ['dns-resolving', 'dns-resolved'].includes(phase)
  const isHit = phase === 'dns-cache-hit'
  const isResolved = phase === 'dns-resolved'

  return (
    <div className="detail-panel" key="dns">
      {showCacheLayers && (
        <div className="dns-cache-layers">
          <div className="cache-layers-label">Checking cache layers...</div>
          <div className="cache-layers-row">
            {cacheLayers.map((layer, i) => (
              <div key={layer} className="cache-layer-wrapper" style={{ animationDelay: `${i * 0.2}s` } as React.CSSProperties}>
                <div className={`cache-layer-box ${isHit && i === 0 ? 'hit' :
                    phase === 'dns-cache-miss' || (isHit && i > 0) ? '' :
                      phase === 'dns-checking' ? 'checking' : ''
                  }`}
                  style={{ animationDelay: `${i * 0.2}s` } as React.CSSProperties}
                >
                  <div className="cache-layer-icon">
                    {isHit && i === 0 ? (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-success)" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
                    ) : phase === 'dns-cache-miss' ? (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-error)" strokeWidth="2.5" opacity="0.6"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                    ) : (
                      <div className="cache-search-dot" />
                    )}
                  </div>
                  <span className="cache-layer-name">{layer}</span>
                </div>
              </div>
            ))}
          </div>
          {isHit && resolvedIp && (
            <div className="dns-result-badge hit-badge">
              Found! IP: <span className="mono">{resolvedIp}</span>
            </div>
          )}
        </div>
      )}

      {showResolving && (
        <div className="dns-resolve-visual">
          <div className="dns-hierarchy-row">
            {dnsHierarchy.map((server, i) => (
              <div key={server} className="dns-server-wrapper">
                {i > 0 && <div className="dns-arrow" style={{ animationDelay: `${i * 0.4}s` } as React.CSSProperties} />}
                <div className={`dns-server-box ${isResolved && i === dnsHierarchy.length - 1 ? 'found' : ''}`}
                  style={{ animationDelay: `${i * 0.4}s` } as React.CSSProperties}>
                  <span className="dns-server-label">{server}</span>
                  {i === 0 && <span className="dns-server-detail">.root</span>}
                  {i === 1 && <span className="dns-server-detail">.com / .org</span>}
                  {i === 2 && <span className="dns-server-detail">authoritative</span>}
                </div>
              </div>
            ))}
          </div>
          {isResolved && resolvedIp && (
            <div className="dns-result-badge resolve-badge">
              Resolved! IP: <span className="mono">{resolvedIp}</span>
            </div>
          )}
        </div>
      )}

      <div className="step-explanation" style={{ '--accent': 'var(--color-dns)' } as React.CSSProperties}>
        {showCacheLayers && !isHit && phase !== 'dns-cache-miss' && 'The browser checks multiple cache layers for a previously saved IP address.'}
        {isHit && 'IP address found in cache! No network request needed for DNS resolution.'}
        {phase === 'dns-cache-miss' && 'Not found in any cache. Starting recursive DNS lookup...'}
        {showResolving && !isResolved && 'A recursive DNS lookup queries root servers, then TLD servers, then the authoritative nameserver.'}
        {isResolved && 'The authoritative DNS server returns the IP address for this domain.'}
      </div>
    </div>
  )
}

function renderTcp(phase: AnimationPhase) {
  const showSyn = ['tcp-syn', 'tcp-syn-ack', 'tcp-ack'].includes(phase)
  const showSynAck = ['tcp-syn-ack', 'tcp-ack'].includes(phase)
  const showAck = phase === 'tcp-ack'

  return (
    <div className="detail-panel" key="tcp">
      <div className="handshake-arena">
        <div className="hs-endpoint">
          <div className="hs-icon browser-hs">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="2" y="3" width="20" height="14" rx="2" />
              <line x1="8" y1="21" x2="16" y2="21" />
              <line x1="12" y1="17" x2="12" y2="21" />
            </svg>
          </div>
          <span className="hs-label">Browser</span>
        </div>

        <div className="hs-middle">
          {showSyn && (
            <div className="tcp-packet-row syn-row">
              <div className="tcp-packet send-right">
                <span className="tcp-flag">SYN</span>
              </div>
              <span className="tcp-desc">seq=0</span>
            </div>
          )}
          {showSynAck && (
            <div className="tcp-packet-row synack-row">
              <div className="tcp-packet send-left">
                <span className="tcp-flag">SYN-ACK</span>
              </div>
              <span className="tcp-desc">seq=0, ack=1</span>
            </div>
          )}
          {showAck && (
            <div className="tcp-packet-row ack-row">
              <div className="tcp-packet send-right">
                <span className="tcp-flag">ACK</span>
              </div>
              <span className="tcp-desc">ack=1</span>
            </div>
          )}
        </div>

        <div className="hs-endpoint">
          <div className="hs-icon server-hs">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="2" y="2" width="20" height="8" rx="2" />
              <rect x="2" y="14" width="20" height="8" rx="2" />
              <circle cx="6" cy="6" r="1" fill="currentColor" />
              <circle cx="6" cy="18" r="1" fill="currentColor" />
            </svg>
          </div>
          <span className="hs-label">Server</span>
        </div>
      </div>

      {showAck && (
        <div className="connection-established">Connection established!</div>
      )}

      <div className="step-explanation" style={{ '--accent': 'var(--color-tcp)' } as React.CSSProperties}>
        TCP uses a three-way handshake to establish a reliable connection:
        <strong> SYN</strong> (browser requests connection),
        <strong> SYN-ACK</strong> (server acknowledges),
        <strong> ACK</strong> (browser confirms). This ensures both sides are ready.
      </div>
    </div>
  )
}

function renderHttpRequest(parsedUrl: ParsedUrl | null) {
  const domain = parsedUrl?.domain || 'example.com'
  const path = parsedUrl?.path || '/'

  const headers = [
    `GET ${path} HTTP/1.1`,
    `Host: ${domain}`,
    `Accept: text/html,application/xhtml+xml`,
    `User-Agent: Mozilla/5.0`,
    `Connection: keep-alive`,
  ]

  return (
    <div className="detail-panel" key="http-request">
      <div className="http-visual">
        <div className="http-envelope-track">
          <div className="http-envelope">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--color-http)" strokeWidth="1.5">
              <path d="M22 2L11 13" /><path d="M22 2L15 22L11 13L2 9L22 2Z" />
            </svg>
          </div>
        </div>
        <div className="http-headers-block">
          {headers.map((line, i) => (
            <div key={i} className="http-header-line" style={{ animationDelay: `${0.2 + i * 0.12}s` } as React.CSSProperties}>
              <span className={i === 0 ? 'http-method' : 'http-header'}>{line}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="step-explanation" style={{ '--accent': 'var(--color-http)' } as React.CSSProperties}>
        With the connection open, the browser sends an <strong>HTTP GET</strong> request containing
        the resource path, host header, and what content types it can accept.
      </div>
    </div>
  )
}

function renderServerResponse(phase: AnimationPhase, parsedUrl: ParsedUrl | null) {
  const isProcessing = phase === 'http-processing'

  const responseHeaders = [
    'HTTP/1.1 200 OK',
    'Content-Type: text/html; charset=UTF-8',
    `Server: nginx`,
    'Content-Length: 12,485',
  ]

  return (
    <div className="detail-panel" key="server-response">
      {isProcessing ? (
        <div className="server-processing">
          <div className="gear-container">
            <svg className="gear-icon" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--color-response)" strokeWidth="1.5">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </div>
          <div className="processing-text">Server processing request...</div>
        </div>
      ) : (
        <div className="response-visual">
          <div className="response-doc-track">
            <div className="response-doc">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--color-response)" strokeWidth="1.5">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
            </div>
          </div>
          <div className="response-headers-block">
            {responseHeaders.map((line, i) => (
              <div key={i} className="http-header-line" style={{ animationDelay: `${0.2 + i * 0.12}s` } as React.CSSProperties}>
                <span className={i === 0 ? 'response-status' : 'http-header'}>{line}</span>
              </div>
            ))}
          </div>
          <div className="html-snippet">
            <span className="html-tag" style={{ animationDelay: '0.7s' } as React.CSSProperties}>&lt;!DOCTYPE html&gt;</span>
            <span className="html-tag" style={{ animationDelay: '0.8s' } as React.CSSProperties}>&lt;html&gt;</span>
            <span className="html-tag indent" style={{ animationDelay: '0.9s' } as React.CSSProperties}>&lt;head&gt;...&lt;/head&gt;</span>
            <span className="html-tag indent" style={{ animationDelay: '1.0s' } as React.CSSProperties}>&lt;body&gt;...&lt;/body&gt;</span>
            <span className="html-tag" style={{ animationDelay: '1.1s' } as React.CSSProperties}>&lt;/html&gt;</span>
          </div>
        </div>
      )}
      <div className="step-explanation" style={{ '--accent': 'var(--color-response)' } as React.CSSProperties}>
        {isProcessing
          ? 'The server processes the request — fetching data, running application logic, and building the response.'
          : 'The server responds with status 200 OK, response headers, and the HTML content of the page.'
        }
      </div>
    </div>
  )
}

function renderBrowserRender() {
  return <BrowserRenderDetail />
}

function BrowserRenderDetail() {
  const [subPhase, setSubPhase] = useState(0) // 0=dom, 1=paint, 2=page

  useEffect(() => {
    const t1 = setTimeout(() => setSubPhase(1), 600)
    const t2 = setTimeout(() => setSubPhase(2), 1100)
    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, [])

  const domNodes = [
    { text: 'document', indent: 0 },
    { text: '<html>', indent: 1 },
    { text: '<head>', indent: 2 },
    { text: '<title>', indent: 3 },
    { text: '<body>', indent: 2 },
    { text: '<div class="app">', indent: 3 },
    { text: '<h1>', indent: 4 },
    { text: '<p>', indent: 4 },
  ]

  return (
    <div className="detail-panel" key="render">
      <div className="render-visual">
        <div className={`dom-tree ${subPhase >= 1 ? 'painted' : ''}`}>
          <div className="dom-label">DOM Tree</div>
          {domNodes.map((node, i) => (
            <div key={i} className="dom-node" style={{
              paddingLeft: `${node.indent * 1.2}rem`,
              animationDelay: `${i * 0.07}s`
            } as React.CSSProperties}>
              <span className="dom-connector">{node.indent > 0 ? '├─ ' : ''}</span>
              <span className="dom-tag">{node.text}</span>
            </div>
          ))}
          {subPhase >= 1 && <div className="paint-overlay" />}
        </div>
        {subPhase >= 2 && (
          <div className="mini-page">
            <div className="mini-page-bar">
              <span className="mini-dot" /><span className="mini-dot" /><span className="mini-dot" />
              <span className="mini-url-bar" />
            </div>
            <div className="mini-page-content">
              <div className="mini-header-block" />
              <div className="mini-text-block" />
              <div className="mini-text-block short" />
              <div className="mini-img-block" />
            </div>
          </div>
        )}
      </div>
      <div className="step-explanation" style={{ '--accent': 'var(--color-render)' } as React.CSSProperties}>
        The browser parses HTML into a <strong>DOM tree</strong>, applies CSS to compute styles,
        calculates layout, and <strong>paints</strong> pixels to the screen.
      </div>
    </div>
  )
}

function renderComplete(parsedUrl: ParsedUrl | null, resolvedIp: string | null) {
  return (
    <div className="detail-panel complete-panel" key="complete">
      <div className="complete-content">
        <div className="complete-icon">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--color-success)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
        </div>
        <div className="complete-text">Page loaded successfully!</div>
        <div className="complete-details">
          <span className="complete-url mono">{parsedUrl?.domain || '—'}</span>
          <span className="complete-arrow">→</span>
          <span className="complete-ip mono">{resolvedIp || '—'}</span>
        </div>
      </div>
    </div>
  )
}
