import { useEffect, useMemo, useRef } from 'react'
import { buildWalls } from '../mazeGenerator'
import { formatTime } from '../leaderboard'
import { BOTH_KEYS } from '../controls'
import Car from './Car'

const ACCEL = 620
const MAX_SPEED = 260
const MAX_REVERSE = 140
const FRICTION = 380
const TURN_RATE = 2.8
const WALL_THICKNESS = 8

function circleHitsWall(x, y, radius, wall) {
  const closestX = Math.max(wall.x, Math.min(x, wall.x + wall.w))
  const closestY = Math.max(wall.y, Math.min(y, wall.y + wall.h))
  const dx = x - closestX
  const dy = y - closestY
  return dx * dx + dy * dy < radius * radius
}

export default function GameCanvas({ maze, cellSize, keyMap = BOTH_KEYS, onFinish }) {
  const { cols, rows } = maze
  const walls = useMemo(() => buildWalls(maze, cellSize, WALL_THICKNESS), [maze, cellSize])
  const carRadius = Math.min(cellSize * 0.28, 15)
  const width = cols * cellSize
  const height = rows * cellSize
  const start = { x: cellSize * 0.5, y: cellSize * 0.5 }
  const finish = { x: (cols - 0.5) * cellSize, y: (rows - 0.5) * cellSize }

  const carRef = useRef(null)
  const timerRef = useRef(null)
  const keysRef = useRef({ up: false, down: false, left: false, right: false })
  const stateRef = useRef({ x: start.x, y: start.y, angle: 0, speed: 0 })
  const finishedRef = useRef(false)

  useEffect(() => {
    stateRef.current = { x: start.x, y: start.y, angle: 0, speed: 0 }
    finishedRef.current = false
    if (carRef.current) {
      carRef.current.setAttribute('transform', `translate(${start.x},${start.y}) rotate(0)`)
    }
    if (timerRef.current) {
      timerRef.current.textContent = formatTime(0)
    }

    function setKey(code, value) {
      const key = keyMap[code]
      if (!key) return false
      keysRef.current[key] = value
      return true
    }

    function handleKeyDown(e) {
      if (setKey(e.code, true)) e.preventDefault()
    }
    function handleKeyUp(e) {
      if (setKey(e.code, false)) e.preventDefault()
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)

    let frameId
    let lastTime = performance.now()
    const startTime = lastTime

    function tick(now) {
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now

      if (!finishedRef.current) {
        const keys = keysRef.current
        const state = stateRef.current
        let { speed, angle } = state

        if (keys.up) speed += ACCEL * dt
        else if (keys.down) speed -= ACCEL * dt
        else if (speed > 0) speed = Math.max(0, speed - FRICTION * dt)
        else if (speed < 0) speed = Math.min(0, speed + FRICTION * dt)

        speed = Math.max(-MAX_REVERSE, Math.min(MAX_SPEED, speed))

        if (keys.left) angle -= TURN_RATE * dt
        if (keys.right) angle += TURN_RATE * dt

        let { x, y } = state
        const newX = x + Math.cos(angle) * speed * dt
        const newY = y + Math.sin(angle) * speed * dt

        if (!walls.some((w) => circleHitsWall(newX, y, carRadius, w))) {
          x = newX
        } else {
          speed *= 0.4
        }
        if (!walls.some((w) => circleHitsWall(x, newY, carRadius, w))) {
          y = newY
        } else {
          speed *= 0.4
        }

        stateRef.current = { x, y, angle, speed }
        if (carRef.current) {
          carRef.current.setAttribute('transform', `translate(${x},${y}) rotate(${(angle * 180) / Math.PI})`)
        }

        const elapsed = now - startTime
        if (timerRef.current) {
          timerRef.current.textContent = formatTime(elapsed)
        }

        const dx = x - finish.x
        const dy = y - finish.y
        if (dx * dx + dy * dy < (cellSize * 0.35) ** 2) {
          finishedRef.current = true
          onFinish(elapsed)
        }
      }

      frameId = requestAnimationFrame(tick)
    }

    frameId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(frameId)
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [maze, cellSize, keyMap])

  function press(key, value) {
    return (e) => {
      e.preventDefault()
      keysRef.current[key] = value
    }
  }

  return (
    <div className="canvas-wrap">
      <div className="canvas-stack">
        <div className="timer-badge" ref={timerRef}>
          0.00s
        </div>
        <svg className="maze-svg" width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <rect x="0" y="0" width={width} height={height} fill="white" />
        <circle cx={start.x} cy={start.y} r={cellSize * 0.22} fill="var(--green)" opacity="0.35" />
        <text x={finish.x} y={finish.y + cellSize * 0.12} fontSize={cellSize * 0.5} textAnchor="middle">
          🏁
        </text>
        {walls.map((w, i) => (
          <rect key={i} x={w.x} y={w.y} width={w.w} height={w.h} fill="var(--ink)" rx="2" />
        ))}
        <Car ref={carRef} />
        </svg>
      </div>
      <div className="touch-controls">
        <div className="touch-row">
          <button className="touch-btn" onPointerDown={press('up', true)} onPointerUp={press('up', false)} onPointerLeave={press('up', false)}>
            ▲
          </button>
        </div>
        <div className="touch-row">
          <button className="touch-btn" onPointerDown={press('left', true)} onPointerUp={press('left', false)} onPointerLeave={press('left', false)}>
            ◀
          </button>
          <button className="touch-btn" onPointerDown={press('down', true)} onPointerUp={press('down', false)} onPointerLeave={press('down', false)}>
            ▼
          </button>
          <button className="touch-btn" onPointerDown={press('right', true)} onPointerUp={press('right', false)} onPointerLeave={press('right', false)}>
            ▶
          </button>
        </div>
      </div>
    </div>
  )
}
