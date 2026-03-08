import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars, Environment, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import { Anaconda } from './Anaconda';
import { Mouse } from './Mouse';
import { GRID_SIZE, INITIAL_SNAKE, INITIAL_DIRECTION, TICK_RATE, WIN_SCORE, INITIAL_LIVES, GameState } from '../constants';
import confetti from 'canvas-confetti';
import { Heart, Trophy, Play, RotateCcw } from 'lucide-react';

export const SnakeGame: React.FC = () => {
  const [snake, setSnake] = useState<THREE.Vector3[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<THREE.Vector3>(INITIAL_DIRECTION);
  const [nextDirection, setNextDirection] = useState<THREE.Vector3>(INITIAL_DIRECTION);
  const [mouse, setMouse] = useState<THREE.Vector3>(new THREE.Vector3(5, 0, 5));
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(INITIAL_LIVES);
  const [gameState, setGameState] = useState<GameState>('START');
  const [highScore, setHighScore] = useState(0);

  const [isPaused, setIsPaused] = useState(false);

  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);

  const generateMouse = useCallback((currentSnake: THREE.Vector3[]) => {
    let newPos: THREE.Vector3;
    do {
      newPos = new THREE.Vector3(
        Math.floor(Math.random() * (GRID_SIZE - 1)) - GRID_SIZE / 2,
        0,
        Math.floor(Math.random() * (GRID_SIZE - 1)) - GRID_SIZE / 2
      );
    } while (currentSnake.some(segment => segment.equals(newPos)));
    return newPos;
  }, []);

  const resetGame = useCallback(() => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setNextDirection(INITIAL_DIRECTION);
    setMouse(generateMouse(INITIAL_SNAKE));
    setScore(0);
    setLives(INITIAL_LIVES);
    setGameState('PLAYING');
  }, [generateMouse]);

  const handleGameOver = useCallback(() => {
    if (lives > 1) {
      setLives(prev => prev - 1);
      setSnake(INITIAL_SNAKE);
      setDirection(INITIAL_DIRECTION);
      setNextDirection(INITIAL_DIRECTION);
    } else {
      setLives(0);
      setGameState('GAME_OVER');
      if (score > highScore) setHighScore(score);
    }
  }, [lives, score, highScore]);

  const moveSnake = useCallback(() => {
    if (gameState !== 'PLAYING') return;

    setSnake(prevSnake => {
      const head = prevSnake[0].clone().add(nextDirection);
      setDirection(nextDirection);

      // Wall collision
      const halfGrid = GRID_SIZE / 2;
      if (Math.abs(head.x) > halfGrid || Math.abs(head.z) > halfGrid) {
        handleGameOver();
        return prevSnake;
      }

      // Self collision
      if (prevSnake.some(segment => segment.equals(head))) {
        handleGameOver();
        return prevSnake;
      }

      const newSnake = [head, ...prevSnake];

      // Mouse collision
      if (head.equals(mouse)) {
        const newScore = score + 100;
        setScore(newScore);
        setMouse(generateMouse(newSnake));
        
        if (newScore >= WIN_SCORE) {
          setGameState('WIN');
          confetti({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.6 }
          });
        }
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [gameState, nextDirection, mouse, score, generateMouse, handleGameOver]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && gameState === 'PLAYING') {
        setIsPaused(prev => !prev);
        return;
      }

      if (isPaused) return;

      switch (e.key) {
        case 'ArrowUp':
          if (direction.z !== 1) setNextDirection(new THREE.Vector3(0, 0, -1));
          break;
        case 'ArrowDown':
          if (direction.z !== -1) setNextDirection(new THREE.Vector3(0, 0, 1));
          break;
        case 'ArrowLeft':
          if (direction.x !== 1) setNextDirection(new THREE.Vector3(-1, 0, 0));
          break;
        case 'ArrowRight':
          if (direction.x !== -1) setNextDirection(new THREE.Vector3(1, 0, 0));
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction]);

  useEffect(() => {
    if (gameState === 'PLAYING' && !isPaused) {
      gameLoopRef.current = setInterval(moveSnake, TICK_RATE);
    } else {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    }
    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [gameState, isPaused, moveSnake]);

  return (
    <div className="relative w-full h-screen bg-[#0a0f08] overflow-hidden font-sans">
      {/* UI Overlay */}
      <div className="absolute top-0 left-0 w-full p-6 flex justify-between items-start z-10 pointer-events-none">
        <div className="bg-black/40 backdrop-blur-md p-4 rounded-2xl border border-white/10 pointer-events-auto">
          <div className="flex items-center gap-4 mb-2">
            <div className="flex items-center gap-1">
              {[...Array(INITIAL_LIVES)].map((_, i) => (
                <Heart 
                  key={i} 
                  size={20} 
                  className={i < lives ? "fill-red-500 text-red-500" : "text-gray-600"} 
                />
              ))}
            </div>
          </div>
          <div className="text-white text-3xl font-bold tracking-tighter">
            {score.toString().padStart(4, '0')}
          </div>
          <div className="text-white/50 text-xs uppercase tracking-widest font-semibold">
            Current Score
          </div>
        </div>

        <div className="bg-black/40 backdrop-blur-md p-4 rounded-2xl border border-white/10 text-right pointer-events-auto">
          <div className="flex items-center justify-end gap-2 text-yellow-500 mb-1">
            <Trophy size={16} />
            <span className="text-sm font-bold uppercase tracking-wider">Target: {WIN_SCORE}</span>
          </div>
          <div className="text-white text-xl font-bold">
            Best: {highScore}
          </div>
        </div>
      </div>

      {/* Game States */}
      {isPaused && gameState === 'PLAYING' && (
        <div className="absolute inset-0 flex items-center justify-center z-20 bg-black/40 backdrop-blur-sm">
          <div className="text-white text-6xl font-black italic tracking-tighter animate-pulse">PAUSED</div>
        </div>
      )}

      {gameState !== 'PLAYING' && (
        <div className="absolute inset-0 flex items-center justify-center z-20 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#1a2e15] p-12 rounded-[40px] border-2 border-[#2d4a22] shadow-2xl text-center max-w-md w-full mx-4">
            {gameState === 'START' && (
              <>
                <h1 className="text-6xl font-black text-white mb-4 italic tracking-tighter">ANACONDA</h1>
                <p className="text-emerald-400 mb-8 font-medium">The Great Hunt Begins</p>
                <button 
                  onClick={resetGame}
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-95 shadow-[0_0_30px_rgba(16,185,129,0.3)]"
                >
                  <Play fill="currentColor" /> START HUNTING
                </button>
                <p className="text-white/40 mt-6 text-sm">Use Arrow Keys to Navigate</p>
              </>
            )}

            {gameState === 'GAME_OVER' && (
              <>
                <h1 className="text-5xl font-black text-red-500 mb-4 italic tracking-tighter">HUNT ENDED</h1>
                <p className="text-white/60 mb-8">The anaconda has fallen. Final score: {score}</p>
                <button 
                  onClick={resetGame}
                  className="w-full bg-white text-black font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-95"
                >
                  <RotateCcw /> TRY AGAIN
                </button>
              </>
            )}

            {gameState === 'WIN' && (
              <>
                <h1 className="text-5xl font-black text-yellow-400 mb-4 italic tracking-tighter">APEX PREDATOR</h1>
                <p className="text-white/60 mb-8">You have reached the top of the food chain!</p>
                <button 
                  onClick={resetGame}
                  className="w-full bg-yellow-400 text-black font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-95"
                >
                  <RotateCcw /> HUNT AGAIN
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* 3D Scene */}
      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[0, 15, 15]} fov={50} />
        <OrbitControls 
          enablePan={false} 
          maxPolarAngle={Math.PI / 2.5} 
          minDistance={10} 
          maxDistance={25} 
        />
        
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1.5} castShadow />
        <spotLight position={[-10, 20, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />
        
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        <Environment preset="forest" />

        {/* Floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]} receiveShadow>
          <planeGeometry args={[GRID_SIZE + 2, GRID_SIZE + 2]} />
          <meshStandardMaterial color="#1a2e15" roughness={0.8} />
        </mesh>

        {/* Grid Lines */}
        <gridHelper args={[GRID_SIZE, GRID_SIZE, "#2d4a22", "#1e3316"]} position={[0, -0.49, 0]} />

        {/* Game Elements */}
        <Anaconda segments={snake} />
        <Mouse position={mouse} />

        {/* Boundary Walls */}
        <group position={[0, 0, 0]}>
          <mesh position={[0, 0.5, (GRID_SIZE / 2) + 0.5]}>
            <boxGeometry args={[GRID_SIZE + 2, 1, 1]} />
            <meshStandardMaterial color="#2d4a22" transparent opacity={0.3} />
          </mesh>
          <mesh position={[0, 0.5, -(GRID_SIZE / 2) - 0.5]}>
            <boxGeometry args={[GRID_SIZE + 2, 1, 1]} />
            <meshStandardMaterial color="#2d4a22" transparent opacity={0.3} />
          </mesh>
          <mesh position={[(GRID_SIZE / 2) + 0.5, 0.5, 0]}>
            <boxGeometry args={[1, 1, GRID_SIZE + 2]} />
            <meshStandardMaterial color="#2d4a22" transparent opacity={0.3} />
          </mesh>
          <mesh position={[-(GRID_SIZE / 2) - 0.5, 0.5, 0]}>
            <boxGeometry args={[1, 1, GRID_SIZE + 2]} />
            <meshStandardMaterial color="#2d4a22" transparent opacity={0.3} />
          </mesh>
        </group>
      </Canvas>

      {/* Controls Hint */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/20 text-[10px] uppercase tracking-[0.3em] font-bold">
        Use Arrows to Control • Space to Pause
      </div>
    </div>
  );
};
