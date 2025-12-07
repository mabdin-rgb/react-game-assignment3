import React, { useState, useEffect, useRef } from "react";
import "./App.css";

const GAME_WIDTH = 600;
const GAME_HEIGHT = 400;
const PLAYER_SIZE = 30;
const OBSTACLE_WIDTH = 60;
const GAP_HEIGHT = 140;
const GRAVITY = 0.6;
const JUMP_STRENGTH = -10;
const PLAYER_MOVE_STEP = 20;

function App() {
  const [playerX, setPlayerX] = useState(80);
  const [playerY, setPlayerY] = useState(GAME_HEIGHT / 2);
  const [velocity, setVelocity] = useState(0);

  const [obstacleX, setObstacleX] = useState(GAME_WIDTH);
  const [gapTop, setGapTop] = useState(100);

  const [score, setScore] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [started, setStarted] = useState(false);

  const hasScoredRef = useRef(false);
  const gameLoopRef = useRef(null);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.code === "Space" || e.code === "ArrowUp") {
        if (!started) setStarted(true);
        if (isGameOver) return;
        setVelocity(JUMP_STRENGTH);
      } else if (e.code === "ArrowLeft") {
        setPlayerX((prev) => Math.max(0, prev - PLAYER_MOVE_STEP));
      } else if (e.code === "ArrowRight") {
        setPlayerX((prev) => Math.min(GAME_WIDTH - PLAYER_SIZE, prev + PLAYER_MOVE_STEP));
      } else if (e.code === "KeyR") {
        restartGame();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [started, isGameOver]);

  useEffect(() => {
    if (!started || isGameOver) {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
      return;
    }

    gameLoopRef.current = setInterval(() => {
      setPlayerY((prev) => prev + velocity);
      setVelocity((prev) => prev + GRAVITY);

      setObstacleX((prevX) => {
        let newX = prevX - 4;
        if (newX + OBSTACLE_WIDTH < 0) {
          newX = GAME_WIDTH;
          setGapTop(Math.floor(Math.random() * (GAME_HEIGHT - GAP_HEIGHT - 80) + 40));
          hasScoredRef.current = false;
        }
        return newX;
      });

      setPlayerY((y) => {
        const playerTop = y;
        const playerBottom = y + PLAYER_SIZE;
        if (playerTop < 0 || playerBottom > GAME_HEIGHT) gameOver();
        checkScore();
        checkCollision(playerTop, playerBottom);
        return y;
      });

    }, 20);

    return () => clearInterval(gameLoopRef.current);
  }, [started, isGameOver, velocity]);

  function checkScore() {
    if (!hasScoredRef.current && obstacleX + OBSTACLE_WIDTH < playerX) {
      setScore((s) => s + 1);
      hasScoredRef.current = true;
    }
  }

  function checkCollision(playerTop, playerBottom) {
    const gapBottom = gapTop + GAP_HEIGHT;
    const withinX = playerX + PLAYER_SIZE > obstacleX && playerX < obstacleX + OBSTACLE_WIDTH;
    if (withinX && (playerTop < gapTop || playerBottom > gapBottom)) gameOver();
  }

  function gameOver() {
    setIsGameOver(true);
  }

  function restartGame() {
    setPlayerY(GAME_HEIGHT / 2);
    setVelocity(0);
    setObstacleX(GAME_WIDTH);
    setScore(0);
    setIsGameOver(false);
    setStarted(false);
    hasScoredRef.current = false;
  }

  return (
    <div className="App">
      <h1>React Jump Game</h1>
      <p>Space/Up = Jump | ← → Move | R = Restart</p>

      <div className="game-box" style={{ width: GAME_WIDTH, height: GAME_HEIGHT }}>
        
        <div className="player" style={{ left: playerX, top: playerY, width: PLAYER_SIZE, height: PLAYER_SIZE }} />

        <div className="obstacle" style={{ left: obstacleX, width: OBSTACLE_WIDTH, height: gapTop }} />
        <div className="obstacle" style={{ left: obstacleX, top: gapTop + GAP_HEIGHT, width: OBSTACLE_WIDTH, height: GAME_HEIGHT - (gapTop + GAP_HEIGHT) }} />

        <div className="score">{score}</div>

        {isGameOver && <div className="overlay">Game Over — Press R</div>}
        {!started && !isGameOver && <div className="overlay">Press Space to Start</div>}
      </div>
    </div>
  );
}

export default App;
