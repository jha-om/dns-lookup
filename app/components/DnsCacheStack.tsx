'use client'

interface CacheEntry {
  url: string
  ip: string
  timestamp: Date
}

interface DnsCacheStackProps {
  cache: CacheEntry[]
  newlyAdded: string | null
  formatTime: (date: Date) => string
}

export default function DnsCacheStack({ cache, newlyAdded, formatTime }: DnsCacheStackProps) {
  return (
    <div className="stack-section">
      <div className="stack-header">
        <h2 className="stack-title">DNS Cache</h2>
        <span className="stack-count">{cache.length} / 10 entries</span>
      </div>

      {cache.length === 0 ? (
        <div className="empty-stack">
          <div className="empty-stack-icon">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 8V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v2" />
              <path d="M21 12V10a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v2" />
              <path d="M21 18v-2a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2z" />
              <circle cx="7" cy="17" r="1" fill="currentColor" />
            </svg>
          </div>
          <p>Cache is empty. Enter a URL to start!</p>
        </div>
      ) : (
        <div className="stack-items">
          {cache.map((entry) => (
            <div
              key={entry.url}
              className={`stack-item ${entry.url === newlyAdded ? 'new' : ''}`}
            >
              <div>
                <div className="stack-item-url">{entry.url}</div>
                <div className="stack-item-time">{formatTime(entry.timestamp)}</div>
              </div>
              <div className="stack-item-ip">{entry.ip}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
