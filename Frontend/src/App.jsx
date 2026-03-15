import { useState } from 'react'
import './App.css'

const API = 'http://localhost:5000/api/journal'

function App() {
  const [email, setEmail] = useState('')
  const [ambience, setAmbience] = useState('forest')
  const [text, setText] = useState('')
  const [entries, setEntries] = useState([])
  const [insights, setInsights] = useState(null)
  const [analyses, setAnalyses] = useState({})
  const [loading, setLoading] = useState(false)
  const [activeEmail, setActiveEmail] = useState('')
  const [msg, setMsg] = useState('')

  const show = (m) => { setMsg(m); setTimeout(() => setMsg(''), 3000) }

  const handleSubmit = async (e) => {
    e && e.preventDefault()
    if (!email.trim() || !text.trim()) return show('Email and text required')
    setLoading(true)
    try {
      const res = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), ambience, text }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Save failed')
      setText('')
      show('Saved')
      if (activeEmail === email.trim()) fetchEntries(email.trim())
    } catch (err) {
      show(err.message)
    } finally { setLoading(false) }
  }

  const fetchEntries = async (e) => {
    if (!e) return
    setLoading(true)
    setActiveEmail(e)
    setInsights(null)
    try {
      const res = await fetch(`${API}/${e}`)
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Fetch failed')
      setEntries(data)
    } catch (err) { show(err.message) }
    finally { setLoading(false) }
  }

  const fetchInsights = async () => {
    if (!activeEmail) return
    setLoading(true)
    try {
      const res = await fetch(`${API}/insights/${activeEmail}`)
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Fetch failed')
      setInsights(data)
    } catch (err) { show(err.message) }
    finally { setLoading(false) }
  }

  const analyzeEntry = async (entry) => {
    if (analyses[entry._id]) return
    setLoading(true)
    try {
      const res = await fetch(`${API}/analyze`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: entry.text, entryId: entry._id })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Analyze failed')
      setAnalyses((p) => ({ ...p, [entry._id]: data }))
    } catch (err) { show(err.message) }
    finally { setLoading(false) }
  }

  const ambienceEmoji = { forest: '🌲', ocean: '🌊', mountain: '⛰️' }

  return (
    <div className="app minimal">
      <header className="hdr">ArvyaX Journal</header>
      <main className="main">
        {msg && <div className="toast">{msg}</div>}

        <form className="form" onSubmit={handleSubmit}>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          <select value={ambience} onChange={(e) => setAmbience(e.target.value)}>
            <option value="forest">Forest</option>
            <option value="ocean">Ocean</option>
            <option value="mountain">Mountain</option>
          </select>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} placeholder="Write your entry..."></textarea>
          <div className="row">
            <button className="btn" type="submit" disabled={loading}>{loading ? 'Saving...' : 'Save'}</button>
            <button type="button" className="btn ghost" onClick={() => fetchEntries(email.trim())} disabled={!email}>{loading ? '...' : 'Load'}</button>
            <button type="button" className="btn ghost" onClick={fetchInsights} disabled={!activeEmail || loading}>Insights</button>
          </div>
        </form>

        <section className="list">
          {entries.map((entry) => {
            const analysis = analyses[entry._id] || (entry.emotion ? { emotion: entry.emotion, keywords: entry.keywords, summary: entry.summary, cached: true } : null)
            return (
              <article className="item" key={entry._id}>
                <div className="meta">{ambienceEmoji[entry.ambience]} • {new Date(entry.createdAt).toLocaleDateString()}</div>
                <p>{entry.text}</p>
                {analysis ? (
                  <div className="analysis">
                    <strong>{analysis.emotion}</strong>
                    <div className="keywords">{(analysis.keywords||[]).map(k => <span key={k} className="chip">{k}</span>)}</div>
                    <div className="summary">{analysis.summary}</div>
                  </div>
                ) : (
                  <button className="btn small" onClick={() => analyzeEntry(entry)}>Analyze</button>
                )}
              </article>
            )
          })}
        </section>

        {insights && (
          <section className="insights">
            <div><span>Total</span> {insights.totalEntries}</div>
            <div><span>Top</span> {insights.topEmotion || '—'}</div>
            <div><span>Fav</span> {insights.mostUsedAmbience || '—'}</div>
            <div className="keywords">{insights.recentKeywords?.map(k => <span key={k} className="chip">{k}</span>)}</div>
          </section>
        )}
      </main>
    </div>
  )
}

export default App
