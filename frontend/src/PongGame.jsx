import { useEffect, useRef, useState } from 'react'

const WIDTH = 480
const HEIGHT = 320
const PADDLE_WIDTH = 12
const PADDLE_HEIGHT = 56
const PADDLE_MARGIN = 16
const BALL_SIZE = 12
const PADDLE_SPEED = 6
const BALL_SPEED = 7
const CPU_PADDLE_SPEED = 3
const PADDLE_SPIN = 5.5
const POINTS_TO_WIN = 3
const COUNTDOWN_SECONDS = 3

const centerBall = () => ({
  x: WIDTH / 2 - BALL_SIZE / 2,
  y: HEIGHT / 2 - BALL_SIZE / 2,
})

export default function PongGame() {
  const [paddleY, setPaddleY] = useState(HEIGHT / 2 - PADDLE_HEIGHT / 2)
  const [cpuPaddleY, setCpuPaddleY] = useState(HEIGHT / 2 - PADDLE_HEIGHT / 2)
  const [ball, setBall] = useState(centerBall())
  const [score, setScore] = useState(0)
  const [cpuScore, setCpuScore] = useState(0)
  const [countdown, setCountdown] = useState(null)
  const [winner, setWinner] = useState(null)

  const keysRef = useRef({ up: false, down: false })
  const paddleYRef = useRef(paddleY)
  const cpuPaddleYRef = useRef(cpuPaddleY)
  const ballRef = useRef(ball)
  const scoreRef = useRef(score)
  const cpuScoreRef = useRef(cpuScore)
  const countdownRef = useRef(countdown)
  const winnerRef = useRef(winner)
  const velocityRef = useRef({
    vx: -BALL_SPEED,
    vy: (Math.random() - 0.5) * 3,
  })
  paddleYRef.current = paddleY
  cpuPaddleYRef.current = cpuPaddleY
  ballRef.current = ball
  scoreRef.current = score
  cpuScoreRef.current = cpuScore
  countdownRef.current = countdown
  winnerRef.current = winner

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault()
        keysRef.current.up = true
      }
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault()
        keysRef.current.down = true
      }
    }
    const handleKeyUp = (e) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keysRef.current.up = false
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keysRef.current.down = false
    }
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [])

  useEffect(() => {
    if (countdown === null) return
    if (countdown === 0) {
      ballRef.current = centerBall()
      velocityRef.current = {
        vx: BALL_SPEED * (Math.random() > 0.5 ? 1 : -1),
        vy: (Math.random() - 0.5) * 3,
      }
      setBall(centerBall())
      setCountdown(null)
      countdownRef.current = null
      return
    }
    const t = setTimeout(() => {
      setCountdown(countdown - 1)
      countdownRef.current = countdown - 1
    }, 1000)
    return () => clearTimeout(t)
  }, [countdown])

  useEffect(() => {
    let last = performance.now()
    let rafId

    function loop(now) {
      rafId = requestAnimationFrame(loop)
      const dt = Math.min((now - last) / 16, 3)
      last = now

      const py = paddleYRef.current
      let newPy = py
      if (keysRef.current.up) newPy -= PADDLE_SPEED * dt
      if (keysRef.current.down) newPy += PADDLE_SPEED * dt
      newPy = Math.max(0, Math.min(HEIGHT - PADDLE_HEIGHT, newPy))
      if (newPy !== py) {
        paddleYRef.current = newPy
        setPaddleY(newPy)
      }

      const b = ballRef.current
      const cpuPy = cpuPaddleYRef.current
      const ballCenterY = b.y + BALL_SIZE / 2
      const cpuPaddleCenter = cpuPy + PADDLE_HEIGHT / 2
      const diff = ballCenterY - cpuPaddleCenter
      let newCpuPy = cpuPy + Math.sign(diff) * Math.min(CPU_PADDLE_SPEED * dt, Math.abs(diff))
      newCpuPy = Math.max(0, Math.min(HEIGHT - PADDLE_HEIGHT, newCpuPy))
      if (newCpuPy !== cpuPy) {
        cpuPaddleYRef.current = newCpuPy
        setCpuPaddleY(newCpuPy)
      }

      if (countdownRef.current !== null || winnerRef.current) {
        return
      }

      let v = velocityRef.current
      let nx = b.x + v.vx * dt
      let ny = b.y + v.vy * dt
      let vx = v.vx
      let vy = v.vy

      if (ny <= 0) {
        ny = 0
        vy = Math.abs(vy)
      }
      if (ny + BALL_SIZE >= HEIGHT) {
        ny = HEIGHT - BALL_SIZE
        vy = -Math.abs(vy)
      }

      const cpuPaddleLeft = PADDLE_MARGIN
      const cpuPaddleRight = PADDLE_MARGIN + PADDLE_WIDTH
      const currentCpuPaddleY = cpuPaddleYRef.current
      if (
        vx < 0 &&
        nx <= cpuPaddleRight &&
        nx + BALL_SIZE >= cpuPaddleLeft &&
        ny + BALL_SIZE >= currentCpuPaddleY &&
        ny <= currentCpuPaddleY + PADDLE_HEIGHT
      ) {
        nx = cpuPaddleRight
        vx = Math.abs(vx)
        const ballCenterY = ny + BALL_SIZE / 2
        const hitRatio = Math.max(0, Math.min(1, (ballCenterY - currentCpuPaddleY) / PADDLE_HEIGHT))
        vy = (hitRatio - 0.5) * 2 * PADDLE_SPIN + (Math.random() - 0.5) * 1.2
      }

      if (nx + BALL_SIZE < cpuPaddleLeft) {
        const newCpuScore = cpuScoreRef.current + 1
        cpuScoreRef.current = newCpuScore
        setCpuScore(newCpuScore)
        const c = centerBall()
        ballRef.current = c
        velocityRef.current = { vx: 0, vy: 0 }
        setBall(c)
        if (newCpuScore >= POINTS_TO_WIN) {
          setWinner('you')
        } else {
          setCountdown(COUNTDOWN_SECONDS)
          countdownRef.current = COUNTDOWN_SECONDS
        }
        return
      }

      const paddleLeft = WIDTH - PADDLE_MARGIN - PADDLE_WIDTH
      const paddleRight = WIDTH - PADDLE_MARGIN
      const currentPaddleY = paddleYRef.current
      if (
        vx > 0 &&
        nx + BALL_SIZE >= paddleLeft &&
        nx <= paddleRight &&
        ny + BALL_SIZE >= currentPaddleY &&
        ny <= currentPaddleY + PADDLE_HEIGHT
      ) {
        nx = paddleLeft - BALL_SIZE
        vx = -Math.abs(vx)
        const ballCenterY = ny + BALL_SIZE / 2
        const hitRatio = Math.max(0, Math.min(1, (ballCenterY - currentPaddleY) / PADDLE_HEIGHT))
        vy = (hitRatio - 0.5) * 2 * PADDLE_SPIN + (Math.random() - 0.5) * 1.2
      }

      if (nx + BALL_SIZE > WIDTH) {
        const newScore = scoreRef.current + 1
        scoreRef.current = newScore
        setScore(newScore)
        const c = centerBall()
        ballRef.current = c
        velocityRef.current = { vx: 0, vy: 0 }
        setBall(c)
        if (newScore >= POINTS_TO_WIN) {
          setWinner('cpu')
        } else {
          setCountdown(COUNTDOWN_SECONDS)
          countdownRef.current = COUNTDOWN_SECONDS
        }
        return
      }

      velocityRef.current = { vx, vy }
      ballRef.current = { x: nx, y: ny }
      setBall({ x: nx, y: ny })
    }

    rafId = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(rafId)
  }, [])

  const handlePlayAgain = () => {
    setWinner(null)
    setScore(0)
    setCpuScore(0)
    setBall(centerBall())
    setCountdown(COUNTDOWN_SECONDS)
    ballRef.current = centerBall()
    scoreRef.current = 0
    cpuScoreRef.current = 0
    countdownRef.current = COUNTDOWN_SECONDS
    winnerRef.current = null
    velocityRef.current = { vx: 0, vy: 0 }
  }

  return (
    <div className="pong-wrap">
      <p className="pong-score">
        You: {cpuScore} — CPU: {score} (first to {POINTS_TO_WIN})
      </p>
      <p className="pong-hint">↑ ↓ or W / S to move goalie</p>
      <div
        className="pong-field"
        style={{ width: WIDTH, height: HEIGHT }}
        tabIndex={0}
      >
        <div
          className="pong-paddle pong-paddle-cpu"
          style={{
            left: PADDLE_MARGIN,
            top: cpuPaddleY,
            width: PADDLE_WIDTH,
            height: PADDLE_HEIGHT,
          }}
        />
        <div
          className="pong-paddle"
          style={{
            left: WIDTH - PADDLE_MARGIN - PADDLE_WIDTH,
            top: paddleY,
            width: PADDLE_WIDTH,
            height: PADDLE_HEIGHT,
          }}
        />
        <div
          className="pong-ball"
          style={{
            left: ball.x,
            top: ball.y,
            width: BALL_SIZE,
            height: BALL_SIZE,
          }}
        />
        {countdown !== null && countdown > 0 && (
          <div className="pong-countdown">
            <span className="pong-countdown-num">{countdown}</span>
          </div>
        )}
        {winner && (
          <div className="pong-gameover">
            <h2 className="pong-gameover-title">Congratulations!</h2>
            <p className="pong-gameover-winner">
              {winner === 'you' ? 'You win!' : 'CPU wins!'}
            </p>
            <p className="pong-gameover-score">
              Final score: You {cpuScore} — CPU {score}
            </p>
            <button type="button" className="pong-play-again" onClick={handlePlayAgain}>
              Play again
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
