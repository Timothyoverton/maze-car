const STORAGE_KEY = 'maze-car-leaderboard-v1'
const MAX_ENTRIES = 5

export function loadLeaderboard() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

function saveLeaderboard(board) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(board))
  } catch {
    // storage unavailable, ignore
  }
}

export function recordTime(board, level, name, timeMs) {
  const entries = [...(board[level] || []), { name, timeMs }].sort((a, b) => a.timeMs - b.timeMs).slice(0, MAX_ENTRIES)
  const next = { ...board, [level]: entries }
  saveLeaderboard(next)
  return next
}

export function formatTime(ms) {
  return `${(ms / 1000).toFixed(2)}s`
}

export const MEDALS = ['🥇', '🥈', '🥉']
