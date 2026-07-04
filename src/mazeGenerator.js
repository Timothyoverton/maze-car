const DIRS = [
  ['top', 'bottom', 0, -1],
  ['right', 'left', 1, 0],
  ['bottom', 'top', 0, 1],
  ['left', 'right', -1, 0],
]

function shuffle(array) {
  const copy = [...array]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export function generateMaze(cols, rows) {
  const cells = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({ top: true, right: true, bottom: true, left: true, visited: false })),
  )

  const stack = [[0, 0]]
  cells[0][0].visited = true

  while (stack.length) {
    const [c, r] = stack[stack.length - 1]
    const options = shuffle(DIRS).filter(([, , dc, dr]) => {
      const nc = c + dc
      const nr = r + dr
      return nc >= 0 && nc < cols && nr >= 0 && nr < rows && !cells[nr][nc].visited
    })

    if (options.length === 0) {
      stack.pop()
      continue
    }

    const [dir, opposite, dc, dr] = options[0]
    const nc = c + dc
    const nr = r + dr
    cells[r][c][dir] = false
    cells[nr][nc][opposite] = false
    cells[nr][nc].visited = true
    stack.push([nc, nr])
  }

  return { cells, cols, rows }
}

export function buildWalls({ cells, cols, rows }, cellSize, thickness = 8) {
  const walls = []
  const half = thickness / 2

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = cells[r][c]
      if (cell.top) {
        walls.push({ x: c * cellSize - half, y: r * cellSize - half, w: cellSize + thickness, h: thickness })
      }
      if (cell.left) {
        walls.push({ x: c * cellSize - half, y: r * cellSize - half, w: thickness, h: cellSize + thickness })
      }
      if (r === rows - 1 && cell.bottom) {
        walls.push({ x: c * cellSize - half, y: (r + 1) * cellSize - half, w: cellSize + thickness, h: thickness })
      }
      if (c === cols - 1 && cell.right) {
        walls.push({ x: (c + 1) * cellSize - half, y: r * cellSize - half, w: thickness, h: cellSize + thickness })
      }
    }
  }

  return walls
}
