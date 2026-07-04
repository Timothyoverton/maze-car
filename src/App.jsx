import { useMemo, useState } from 'react'
import GameCanvas from './components/GameCanvas'
import Setup from './components/Setup'
import Leaderboard from './components/Leaderboard'
import { generateMaze } from './mazeGenerator'
import { loadLeaderboard, recordTime, formatTime } from './leaderboard'
import { ARROW_KEYS, WASD_KEYS, BOTH_KEYS } from './controls'
import './App.css'

const LEVELS = [
  { cols: 5, rows: 5, cellSize: 70 },
  { cols: 6, rows: 6, cellSize: 60 },
  { cols: 7, rows: 7, cellSize: 50 },
  { cols: 8, rows: 8, cellSize: 44 },
]

function App() {
  const [mode, setMode] = useState(null) // null | 'solo' | 'versus'
  const [stage, setStage] = useState('setup') // setup | playing | handoff | finished
  const [level, setLevel] = useState(0)
  const [attempt, setAttempt] = useState(0)
  const [activePlayer, setActivePlayer] = useState(1)
  const [times, setTimes] = useState({ p1: null, p2: null })
  const [roundsWon, setRoundsWon] = useState({ p1: 0, p2: 0 })
  const [leaderboard, setLeaderboard] = useState(() => loadLeaderboard())
  const [gameWon, setGameWon] = useState(false)

  const config = LEVELS[level]
  const maze = useMemo(() => generateMaze(config.cols, config.rows), [level, attempt]) // eslint-disable-line react-hooks/exhaustive-deps
  const isLastLevel = level === LEVELS.length - 1

  const keyMap = mode === 'versus' ? (activePlayer === 1 ? ARROW_KEYS : WASD_KEYS) : BOTH_KEYS

  function startGame(chosenMode) {
    setMode(chosenMode)
    setLevel(0)
    setAttempt(0)
    setActivePlayer(1)
    setTimes({ p1: null, p2: null })
    setRoundsWon({ p1: 0, p2: 0 })
    setGameWon(false)
    setStage('playing')
  }

  function handleFinish(elapsedMs) {
    if (mode === 'solo') {
      setLeaderboard(recordTime(leaderboard, level, 'You', elapsedMs))
      setTimes({ p1: elapsedMs, p2: null })
      if (isLastLevel) setGameWon(true)
      setStage('finished')
      return
    }

    if (activePlayer === 1) {
      setTimes((t) => ({ ...t, p1: elapsedMs }))
      setStage('handoff')
      return
    }

    const p1Time = times.p1
    const p2Time = elapsedMs
    const winner = p1Time < p2Time ? 'p1' : p2Time < p1Time ? 'p2' : null
    if (winner) {
      const winnerName = winner === 'p1' ? 'Player 1' : 'Player 2'
      setLeaderboard(recordTime(leaderboard, level, winnerName, Math.min(p1Time, p2Time)))
      setRoundsWon((rw) => ({ ...rw, [winner]: rw[winner] + 1 }))
    }
    setTimes((t) => ({ ...t, p2: p2Time }))
    if (isLastLevel) setGameWon(true)
    setStage('finished')
  }

  function startPlayerTwo() {
    setActivePlayer(2)
    setStage('playing')
  }

  function nextLevel() {
    setLevel((l) => l + 1)
    setAttempt(0)
    setActivePlayer(1)
    setTimes({ p1: null, p2: null })
    setStage('playing')
  }

  function restartRace() {
    setAttempt((a) => a + 1)
    setActivePlayer(1)
    setTimes({ p1: null, p2: null })
    setStage('playing')
  }

  function playAgain() {
    setLevel(0)
    setAttempt((a) => a + 1)
    setActivePlayer(1)
    setTimes({ p1: null, p2: null })
    setRoundsWon({ p1: 0, p2: 0 })
    setGameWon(false)
    setStage('playing')
  }

  function changePlayers() {
    setMode(null)
    setStage('setup')
  }

  if (stage === 'setup') {
    return <Setup onStart={startGame} />
  }

  function statusMessage() {
    if (gameWon) {
      if (mode === 'versus') {
        const winner = roundsWon.p1 === roundsWon.p2 ? "It's a tie!" : roundsWon.p1 > roundsWon.p2 ? 'Player 1 wins the match! 🎉' : 'Player 2 wins the match! 🎉'
        return winner
      }
      return 'You beat every level! 🎉'
    }
    if (stage === 'handoff') return `Player 1: ${formatTime(times.p1)} — Player 2, get ready!`
    if (stage === 'finished') {
      if (mode === 'versus') {
        const winner = times.p1 < times.p2 ? 'Player 1' : times.p2 < times.p1 ? 'Player 2' : 'Tie'
        return winner === 'Tie' ? "It's a tie!" : `${winner} wins this level! 🏁`
      }
      return 'You reached the finish! 🏁'
    }
    if (mode === 'versus') {
      return `Level ${level + 1} of ${LEVELS.length} — Player ${activePlayer}'s turn (${activePlayer === 1 ? 'Arrow Keys' : 'WASD'})`
    }
    return `Level ${level + 1} of ${LEVELS.length} — drive to the flag!`
  }

  return (
    <div className="game">
      <h1>Maze Car 🚗</h1>
      <p className="status">{statusMessage()}</p>

      {stage === 'handoff' ? (
        <button className="start-button" onClick={startPlayerTwo}>
          Start Player 2
        </button>
      ) : (
        <GameCanvas
          key={`${level}-${attempt}-p${activePlayer}`}
          maze={maze}
          cellSize={config.cellSize}
          keyMap={keyMap}
          onFinish={handleFinish}
        />
      )}

      {stage === 'finished' && mode === 'versus' && (
        <p className="versus-times">
          Player 1: {formatTime(times.p1)} &nbsp;|&nbsp; Player 2: {formatTime(times.p2)}
        </p>
      )}

      <div className="button-row">
        {stage === 'finished' && !gameWon && (
          <button className="start-button" onClick={nextLevel}>
            Next Level
          </button>
        )}
        {gameWon && (
          <button className="start-button" onClick={playAgain}>
            Play Again
          </button>
        )}
        {stage === 'playing' && (
          <button className="restart-button" onClick={restartRace}>
            Restart
          </button>
        )}
        {stage !== 'handoff' && (
          <button className="restart-button" onClick={changePlayers}>
            Change Players
          </button>
        )}
      </div>

      <Leaderboard entries={leaderboard[level]} />
    </div>
  )
}

export default App
