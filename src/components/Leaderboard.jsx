import { formatTime, MEDALS } from '../leaderboard'

export default function Leaderboard({ entries }) {
  if (!entries || entries.length === 0) return null

  return (
    <div className="leaderboard">
      <h3>🏆 Best Times</h3>
      <ol className="leaderboard-list">
        {entries.map((entry, i) => (
          <li key={i}>
            <span className="leaderboard-rank">{MEDALS[i] || `${i + 1}.`}</span>
            <span className="leaderboard-name">{entry.name}</span>
            <span className="leaderboard-time">{formatTime(entry.timeMs)}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}
