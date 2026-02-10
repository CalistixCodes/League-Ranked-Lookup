import { useState } from 'react'
import './App.css'

const API_BASE = 'http://localhost:3000'

const REGIONS = [
  { value: 'na1', label: 'NA' },
  { value: 'euw1', label: 'EUW' },
  { value: 'eun1', label: 'EUNE' },
  { value: 'kr', label: 'KR' },
  { value: 'br1', label: 'BR' },
  { value: 'jp1', label: 'JP' },
  { value: 'la1', label: 'LAN' },
  { value: 'la2', label: 'LAS' },
  { value: 'oc1', label: 'OCE' },
  { value: 'tr1', label: 'TR' },
  { value: 'ru', label: 'RU' },
]

function App() {
  const [summonerName, setSummonerName] = useState('')
  const [tagLine, setTagLine] = useState('NA1')
  const [region, setRegion] = useState('na1')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!summonerName.trim()) {
      setError('Please enter a summoner name')
      return
    }

    setLoading(true)
    setError('')
    setResult(null)

    try {
      const params = new URLSearchParams({ tagLine: tagLine.trim() || 'NA1' })
      const res = await fetch(
        `${API_BASE}/riot/solo-rank/${region}/${encodeURIComponent(
          summonerName.trim(),
        )}?${params}`,
      )

      if (!res.ok) {
        let errorMessage = `Request failed with status ${res.status}`
        try {
          const errorData = await res.json()
          errorMessage = errorData.message || errorData.status?.message || errorMessage
        } catch {
          const text = await res.text()
          if (text) errorMessage = text
        }
        if (res.status === 403) {
          errorMessage =
            'Riot API key expired or invalid. Generate a new key at developer.riotgames.com, put it in backend/.env as RIOT_API_KEY=..., then restart the backend.'
        }
        throw new Error(errorMessage)
      }

      const data = await res.json()
      setResult(data)
    } catch (err) {
      console.error(err)
      setError(err.message || 'Failed to load ranked solo queue data')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="App">
      <h1>League Ranked Solo Lookup</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="summoner">Summoner name</label>
          <input
            id="summoner"
            type="text"
            value={summonerName}
            onChange={(e) => setSummonerName(e.target.value)}
            placeholder="e.g. Calistix"
            disabled={loading}
          />
        </div>
        <div>
          <label htmlFor="tagLine">Tag line</label>
          <input
            id="tagLine"
            type="text"
            value={tagLine}
            onChange={(e) => setTagLine(e.target.value)}
            placeholder="e.g. NA1"
            disabled={loading}
          />
        </div>
        <div>
          <label htmlFor="region">Region</label>
          <select
            id="region"
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            disabled={loading}
          >
            {REGIONS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" disabled={loading}>
          {loading ? 'Searching…' : 'Search ranked solo'}
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      {result && (
        <div className="result">
          <h2>{result.summoner?.name ?? 'Summoner'}</h2>
          {result.soloQueue ? (
            <p>
              <strong>{result.soloQueue.tier}</strong> {result.soloQueue.rank} —{' '}
              {result.soloQueue.leaguePoints} LP ({result.soloQueue.wins}W /{' '}
              {result.soloQueue.losses}L)
            </p>
          ) : (
            <p>No ranked solo queue data this season.</p>
          )}
        </div>
      )}
    </div>
  )
}

export default App
