'use client'

import { useState, useCallback, FormEvent } from 'react'
import Pipeline, { AnimationPhase } from './components/Pipeline'
import StepDetail, { ParsedUrl } from './components/StepDetail'
import DnsCacheStack from './components/DnsCacheStack'

interface CacheEntry {
  url: string
  ip: string
  timestamp: Date
}

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

function generateIP(url: string): string {
  let hash = 0
  for (let i = 0; i < url.length; i++) {
    const char = url.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  console.log("hash: ", hash);
  const absHash = Math.abs(hash);
  console.log("abshash: ", absHash);
  return `${(absHash % 223) + 1}.${(absHash % 254) + 1}.${((absHash >> 8) % 254) + 1}.${((absHash >> 16) % 254) + 1}`
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
}

function parseUrl(raw: string): ParsedUrl {
  let scheme = 'https://'
  let rest = raw

  const schemeMatch = raw.match(/^(https?:\/\/)/)
  if (schemeMatch) {
    scheme = schemeMatch[1]
    rest = raw.slice(scheme.length)
  }

  rest = rest.replace(/\/$/, '')

  const queryIdx = rest.indexOf('?')
  let query = ''
  if (queryIdx !== -1) {
    query = rest.slice(queryIdx)
    rest = rest.slice(0, queryIdx)
  }

  const pathIdx = rest.indexOf('/')
  let domain = rest
  let path = '/'
  if (pathIdx !== -1) {
    domain = rest.slice(0, pathIdx)
    path = rest.slice(pathIdx)
  }

  return { scheme, domain, path, query }
}

const validateUrl = (url: string): boolean => {
  const urlPattern = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?(\?[^\s]*)?$/i
  return urlPattern.test(url.trim())
}

export default function Home() {
  const [urlInput, setUrlInput] = useState('')
  const [cache, setCache] = useState<CacheEntry[]>([])
  const [error, setError] = useState('')
  const [phase, setPhase] = useState<AnimationPhase>('idle')
  const [parsedUrl, setParsedUrl] = useState<ParsedUrl | null>(null)
  const [resolvedIp, setResolvedIp] = useState<string | null>(null)
  const [isCacheHit, setIsCacheHit] = useState(false)
  const [newlyAdded, setNewlyAdded] = useState<string | null>(null)

  const handleSubmit = useCallback(async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setResolvedIp(null)
    setNewlyAdded(null)
    setIsCacheHit(false)

    const trimmedUrl = urlInput.trim().toLowerCase()

    if (!trimmedUrl) {
      setError('Please enter a URL')
      return
    }

    if (!validateUrl(trimmedUrl)) {
      setError('Please enter a valid URL (e.g., google.com)')
      return
    }

    const cleanUrl = trimmedUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')
    const parsed = parseUrl(cleanUrl)
    setParsedUrl(parsed)

    // Step 1: URL Parsing
    setPhase('url-parsing')
    await delay(1400)

    // Step 2: DNS Lookup
    setPhase('dns-checking')
    await delay(900)

    const existing = cache.find(entry => entry.url === parsed.domain)

    if (existing) {
      setIsCacheHit(true)
      setPhase('dns-cache-hit')
      setResolvedIp(existing.ip)
      setCache(prev => {
        const updated = prev.filter(e => e.url !== parsed.domain)
        return [{ ...existing, timestamp: new Date() }, ...updated]
      })
      await delay(1000)
    } else {
      setPhase('dns-cache-miss')
      await delay(800)
      setPhase('dns-resolving')
      await delay(1500)

      const newIP = generateIP(parsed.domain)
      setResolvedIp(newIP)

      const newEntry: CacheEntry = {
        url: parsed.domain,
        ip: newIP,
        timestamp: new Date(),
      }

      setCache(prev => {
        const updated = [newEntry, ...prev]
        return updated.length > 10 ? updated.slice(0, 10) : updated
      })
      setNewlyAdded(parsed.domain)
    }

    setPhase('dns-resolved')
    await delay(600)

    // Step 3: TCP Handshake
    setPhase('tcp-syn')
    await delay(800)
    setPhase('tcp-syn-ack')
    await delay(800)
    setPhase('tcp-ack')
    await delay(700)

    // Step 4: HTTP Request
    setPhase('http-request')
    await delay(1200)

    // Step 5: Server Response
    setPhase('http-processing')
    await delay(1300)
    setPhase('http-response')
    await delay(1200)

    // Step 6: Browser Rendering
    setPhase('rendering')
    await delay(1800)

    // Complete
    setPhase('complete')
    await delay(3000)

    setNewlyAdded(null)
    setPhase('idle')
    setUrlInput('')
  }, [urlInput, cache])

  const isRunning = phase !== 'idle'

  return (
    <div className="app-container">
      <header className="header">
        <h1>
          <a className='link' href="https://youtu.be/4lb3dAtKcJo?si=NX8jQXoUAc6Sy4uG">
            What Happens When You Type a URL?
          </a>
        </h1>
        <p>An interactive visualization of the web request journey</p>
      </header>

      <form onSubmit={handleSubmit}>
        <div className="input-section">
          <div className="input-wrapper">
            <span className="input-prefix">https://</span>
            <input
              type="text"
              className="url-input"
              placeholder="example.com/about"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              disabled={isRunning}
            />
          </div>
          <button
            type="submit"
            className="submit-btn"
            disabled={isRunning}
          >
            {isRunning ? (
              <span className="btn-running">
                <span className="btn-spinner" />
                Running...
              </span>
            ) : (
              <>Go</>
            )}
          </button>
        </div>
      </form>

      {error && <div className="error-message">{error}</div>}

      <div className="animation-area">
        <Pipeline phase={phase} />
        <StepDetail
          phase={phase}
          parsedUrl={parsedUrl}
          resolvedIp={resolvedIp}
          isCacheHit={isCacheHit}
        />
      </div>

      <DnsCacheStack
        cache={cache}
        newlyAdded={newlyAdded}
        formatTime={formatTime}
      />
    </div>
  )
}
