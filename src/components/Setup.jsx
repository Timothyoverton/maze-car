import { useState } from 'react'

export default function Setup({ onStart }) {
  const [mode, setMode] = useState('solo')

  return (
    <div className="setup">
      <h1>Maze Car 🚗</h1>
      <div className="setup-section">
        <h2>How many players?</h2>
        <div className="choice-row">
          <button
            className={`choice ${mode === 'solo' ? 'choice--selected' : ''}`}
            onClick={() => setMode('solo')}
          >
            1 Player
          </button>
          <button
            className={`choice ${mode === 'versus' ? 'choice--selected' : ''}`}
            onClick={() => setMode('versus')}
          >
            2 Players
          </button>
        </div>
        {mode === 'versus' && (
          <p className="setup-hint">
            Player 1 drives with <strong>Arrow Keys</strong>, then Player 2 drives with <strong>W A S D</strong>.
            Quickest time wins!
          </p>
        )}
      </div>
      <button className="start-button" onClick={() => onStart(mode)}>
        Start
      </button>
    </div>
  )
}
