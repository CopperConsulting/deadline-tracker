import { useEffect, useMemo, useState } from 'react'
import { SAMPLE_BIDS, daysUntil } from './sampleBids'
import { loadBids, type DisplayBid } from './liveBids'

function countdownLabel(days: number): string {
  if (days < 0) return `Past due by ${Math.abs(days)} day${Math.abs(days) === 1 ? '' : 's'}`
  if (days === 0) return 'Due today'
  if (days === 1) return 'Due tomorrow (1 day left)'
  return `${days} days left`
}

function badgeClass(status: string): string {
  return status.toLowerCase().replace(/[^a-z0-9]+/g, '-')
}

export default function App() {
  const [bids, setBids] = useState<DisplayBid[]>(() =>
    SAMPLE_BIDS.map((b) => ({
      id: b.id,
      title: b.title,
      agency: b.agency,
      status: b.status,
      dueDate: b.dueDate,
      value: b.value,
      kind: '',
      notes: '',
      file: '',
      priority: null,
    })),
  )
  const [mode, setMode] = useState<'live' | 'sample'>('sample')
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [agencyFilter, setAgencyFilter] = useState('')

  useEffect(() => {
    let cancelled = false
    loadBids().then((result) => {
      if (cancelled) return
      setBids(result.bids)
      setMode(result.mode)
      setLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const statuses = useMemo(() => [...new Set(bids.map((b) => b.status))], [bids])
  const agencies = useMemo(() => [...new Set(bids.map((b) => b.agency))], [bids])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return bids
      .filter((b) => {
        const matchesQuery = !q || `${b.id} ${b.title} ${b.agency} ${b.kind}`.toLowerCase().includes(q)
        const matchesStatus = !statusFilter || b.status === statusFilter
        const matchesAgency = !agencyFilter || b.agency === agencyFilter
        return matchesQuery && matchesStatus && matchesAgency
      })
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
  }, [bids, query, statusFilter, agencyFilter])

  return (
    <main className="tracker">
      <header>
        <h1>Deadline Tracker</h1>
        <p className="sub">Copper Consulting Agency &mdash; Baton Rouge, LA</p>
        {loading ? (
          <p className="loading-note">Loading bids&hellip;</p>
        ) : mode === 'live' ? (
          <p className="live-note">LIVE DATA &mdash; {bids.length} bids from the synced ops bid file</p>
        ) : (
          <p className="sample-note">
            SAMPLE DATA (offline demo) &mdash; illustrative bids, not real opportunities or past work.
            Drop the synced ops bids.json into public/ as bids.json to go live.
          </p>
        )}
      </header>

      <section className="controls">
        <label>
          Search
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Keyword, e.g. salt or janitorial" />
        </label>
        <label>
          Status
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All statuses</option>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label>
          Agency
          <select value={agencyFilter} onChange={(e) => setAgencyFilter(e.target.value)}>
            <option value="">All agencies</option>
            {agencies.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </label>
      </section>

      <p className="count">
        {filtered.length} of {bids.length} {mode === 'live' ? 'live' : 'sample'} bids shown (sorted
        soonest first)
      </p>

      {filtered.length ? (
        <table>
          <thead>
            <tr>
              <th>Bid</th>
              <th>Title</th>
              <th>Agency</th>
              <th>Status</th>
              <th>Due date</th>
              <th>Countdown</th>
              <th>Kind</th>
              <th>Value</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((bid) => {
              const days = daysUntil(bid.dueDate)
              const urgency =
                bid.status === 'Closed' || bid.status === 'closed-unknown'
                  ? 'closed'
                  : days < 0
                    ? 'overdue'
                    : days <= 3
                      ? 'urgent'
                      : days <= 7
                        ? 'soon'
                        : 'ok'
              return (
                <tr key={bid.id}>
                  <td>{bid.id}</td>
                  <td>
                    {bid.title}
                    {bid.notes ? <small className="notes">{bid.notes}</small> : null}
                  </td>
                  <td>{bid.agency}</td>
                  <td>
                    <span className={`badge ${badgeClass(bid.status)}`}>{bid.status}</span>
                  </td>
                  <td>{bid.dueDate}</td>
                  <td>
                    <span className={`countdown ${urgency}`}>{countdownLabel(days)}</span>
                  </td>
                  <td>{bid.kind || '—'}</td>
                  <td>{bid.value == null ? '—' : `$${bid.value.toLocaleString()}`}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      ) : (
        <p className="empty">No {mode === 'live' ? 'live' : 'sample'} bids match those filters.</p>
      )}
      <p className="foot-note">
        Business tool: this tracker lists deadlines for review only. It never submits a bid.
      </p>
    </main>
  )
}
