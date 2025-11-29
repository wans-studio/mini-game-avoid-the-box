import { useEffect, useRef, useState } from 'react';

interface Player {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
}

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
}

export default function Game() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [gameOver, setGameOver] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);

  const gameStateRef = useRef({
    player: { x: 375, y: 530, width: 50, height: 50, speed: 7 } as Player,
    boxes: [] as Box[],
    keys: { left: false, right: false },
    animationId: 0,
    lastBoxTime: 0,
    boxInterval: 1500,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        gameStateRef.current.keys.left = true;
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        gameStateRef.current.keys.right = true;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        gameStateRef.current.keys.left = false;
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        gameStateRef.current.keys.right = false;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      if (gameStateRef.current.animationId) {
        cancelAnimationFrame(gameStateRef.current.animationId);
      }
    };
  }, []);

  const checkCollision = (player: Player, box: Box): boolean => {
    return (
      player.x < box.x + box.width &&
      player.x + player.width > box.x &&
      player.y < box.y + box.height &&
      player.y + player.height > box.y
    );
  };

  const startGame = () => {
    setGameStarted(true);
    setGameOver(false);
    setScore(0);
    setLevel(1);
    gameStateRef.current.player = { x: 375, y: 530, width: 50, height: 50, speed: 7 };
    gameStateRef.current.boxes = [];
    gameStateRef.current.lastBoxTime = Date.now();
    gameLoop();
  };

  const gameLoop = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const state = gameStateRef.current;
    const currentTime = Date.now();

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw background
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Update player position
    if (state.keys.left && state.player.x > 0) {
      state.player.x -= state.player.speed;
    }
    if (state.keys.right && state.player.x < canvas.width - state.player.width) {
      state.player.x += state.player.speed;
    }

    // Draw player
    ctx.fillStyle = '#00d9ff';
    ctx.fillRect(state.player.x, state.player.y, state.player.width, state.player.height);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(state.player.x, state.player.y, state.player.width, state.player.height);

    // Generate new boxes
    if (currentTime - state.lastBoxTime > state.boxInterval) {
      const boxX = Math.random() * (canvas.width - 40);
      const currentLevel = Math.floor(score / 10) + 1;
      const boxSpeed = 2 + (currentLevel - 1) * 0.5;
      state.boxes.push({
        x: boxX,
        y: -40,
        width: 40,
        height: 40,
        speed: boxSpeed,
      });
      state.lastBoxTime = currentTime;
    }

    // Update and draw boxes
    let newScore = score;
    state.boxes = state.boxes.filter((box) => {
      box.y += box.speed;

      // Check collision
      if (checkCollision(state.player, box)) {
        setGameOver(true);
        setGameStarted(false);
        return false;
      }

      // Remove boxes that are off screen and increment score
      if (box.y > canvas.height) {
        newScore++;
        return false;
      }

      // Draw box
      ctx.fillStyle = '#ff6b6b';
      ctx.fillRect(box.x, box.y, box.width, box.height);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.strokeRect(box.x, box.y, box.width, box.height);

      return true;
    });

    if (newScore !== score) {
      setScore(newScore);
      const newLevel = Math.floor(newScore / 10) + 1;
      if (newLevel !== level) {
        setLevel(newLevel);
      }
    }

    if (!gameOver) {
      state.animationId = requestAnimationFrame(gameLoop);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
      <div className="mb-6 text-center">
        <h1 className="text-5xl font-bold text-white mb-2 drop-shadow-lg">
          🕹️ Avoid the Box
        </h1>
        <p className="text-gray-300 text-lg">Hindari kotak jatuh dan raih skor tertinggi!</p>
      </div>

      <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-6 shadow-2xl border border-slate-700">
        <div className="flex justify-between items-center mb-4 gap-8">
          <div className="text-center">
            <p className="text-gray-400 text-sm uppercase tracking-wide">Skor</p>
            <p className="text-4xl font-bold text-cyan-400">{score}</p>
          </div>
          <div className="text-center">
            <p className="text-gray-400 text-sm uppercase tracking-wide">Level</p>
            <p className="text-4xl font-bold text-purple-400">{level}</p>
          </div>
        </div>

        <div className="relative">
          <canvas
            ref={canvasRef}
            width={800}
            height={600}
            className="border-4 border-slate-600 rounded-lg shadow-xl bg-slate-900"
          />

          {!gameStarted && !gameOver && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 rounded-lg">
              <h2 className="text-3xl font-bold text-white mb-4">Selamat Datang!</h2>
              <p className="text-gray-300 mb-2">Gunakan ← → atau A D untuk bergerak</p>
              <p className="text-gray-300 mb-6">Hindari kotak merah yang jatuh!</p>
              <button
                onClick={startGame}
                className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-500 text-white text-xl font-bold rounded-lg hover:from-cyan-600 hover:to-blue-600 transition-all transform hover:scale-105 shadow-lg"
              >
                Mulai Game
              </button>
            </div>
          )}

          {gameOver && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 rounded-lg">
              <h2 className="text-4xl font-bold text-red-400 mb-4">Game Over!</h2>
              <p className="text-2xl text-white mb-2">Skor Akhir: {score}</p>
              <p className="text-xl text-gray-300 mb-6">Level: {level}</p>
              <button
                onClick={startGame}
                className="px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xl font-bold rounded-lg hover:from-green-600 hover:to-emerald-600 transition-all transform hover:scale-105 shadow-lg"
              >
                Main Lagi
              </button>
            </div>
          )}
        </div>

        <div className="mt-4 text-center text-gray-400 text-sm">
          <p>Kontrol: ← → atau A D | Skor +1 setiap kotak terhindar | Level naik setiap 10 poin</p>
        </div>
      </div>
    </div>
  );
}