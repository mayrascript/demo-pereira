import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldAlert } from 'lucide-react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const SPEED = 150;

export default function SnakeGame({ onScoreUpdate }: { onScoreUpdate: (score: number) => void }) {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const gameRef = useRef<HTMLDivElement>(null);

  const generateFood = useCallback(() => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      if (!snake.some(segment => segment.x === newFood!.x && segment.y === newFood!.y)) break;
    }
    return newFood;
  }, [snake]);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setFood({ x: 5, y: 5 });
    setGameOver(false);
    setScore(0);
    onScoreUpdate(0);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      switch (key) {
        case 'arrowup':
        case 'w':
          if (direction.y === 0) setDirection({ x: 0, y: -1 });
          break;
        case 'arrowdown':
        case 's':
          if (direction.y === 0) setDirection({ x: 0, y: 1 });
          break;
        case 'arrowleft':
        case 'a':
          if (direction.x === 0) setDirection({ x: -1, y: 0 });
          break;
        case 'arrowright':
        case 'd':
          if (direction.x === 0) setDirection({ x: 1, y: 0 });
          break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction]);

  useEffect(() => {
    if (gameOver) return;

    const moveSnake = setInterval(() => {
      setSnake(prev => {
        const head = { x: prev[0].x + direction.x, y: prev[0].y + direction.y };

        // Wall collision
        if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
          setGameOver(true);
          return prev;
        }

        // Self collision
        if (prev.some(segment => segment.x === head.x && segment.y === head.y)) {
          setGameOver(true);
          return prev;
        }

        const newSnake = [head, ...prev];

        // Food collision
        if (head.x === food.x && head.y === food.y) {
          const newScore = score + 10;
          setScore(newScore);
          onScoreUpdate(newScore);
          setFood(generateFood());
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    }, SPEED);

    return () => clearInterval(moveSnake);
  }, [direction, food, gameOver, score, generateFood, onScoreUpdate]);

  return (
    <div className="relative w-full aspect-square max-w-[480px] bg-black border-4 border-accent-secondary shadow-[0_0_20px_var(--color-accent-secondary)] overflow-hidden" ref={gameRef}>
      {/* Grid Pattern */}
      <div className="absolute inset-0 opacity-20 pointer-events-none" 
           style={{ 
             backgroundImage: 'linear-gradient(var(--color-accent-secondary) 1px, transparent 1px), linear-gradient(90deg, var(--color-accent-secondary) 1px, transparent 1px)',
             backgroundSize: `${100 / GRID_SIZE}% ${100 / GRID_SIZE}%`
           }} 
      />
      <div className="absolute inset-0 pointer-events-none grid-dots opacity-20" />

      {/* Snake segments */}
      {snake.map((segment, i) => (
        <motion.div
          key={`${i}-${segment.x}-${segment.y}`}
          className="absolute bg-accent-primary"
          initial={false}
          animate={{
            left: `${(segment.x / GRID_SIZE) * 100}%`,
            top: `${(segment.y / GRID_SIZE) * 100}%`,
            width: `${100 / GRID_SIZE}%`,
            height: `${100 / GRID_SIZE}%`,
          }}
          style={{
            zIndex: snake.length - i,
            opacity: 1 - (i / snake.length) * 0.6,
            boxShadow: i === 0 ? '0 0 15px var(--color-accent-primary)' : 'none',
            borderRadius: i === 0 ? '2px' : '0',
          }}
        />
      ))}

      {/* Food */}
      <motion.div
        className="absolute bg-accent-secondary rounded-full"
        animate={{
          left: `${(food.x / GRID_SIZE) * 100}%`,
          top: `${(food.y / GRID_SIZE) * 100}%`,
          width: `${100 / GRID_SIZE}%`,
          height: `${100 / GRID_SIZE}%`,
          scale: [0.8, 1.1, 0.8],
        }}
        transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut" }}
        style={{ boxShadow: '0 0 15px var(--color-accent-secondary)' }}
      />

      <AnimatePresence>
        {gameOver && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/90 backdrop-blur-md p-8 text-center tear-layer"
          >
            <ShieldAlert className="w-16 h-16 text-accent-secondary mb-4 opacity-100 glitch-effect" />
            <h2 className="text-4xl font-bold text-accent-primary mb-2 tracking-[0.3em] uppercase glitch-hover" data-text="FATAL_EXCEPTION">
              FATAL_EXCEPTION
            </h2>
            <div className="text-accent-secondary mb-8 text-sm uppercase tracking-[0.2em]">
              0x0000_OVERFLOW_DETECTED
              <br />
              <span className="text-white">Payload: {score.toString().padStart(4, '0')}</span>
            </div>
            <button 
              onClick={resetGame}
              className="px-8 py-3 border-4 border-accent-secondary bg-[#001100] text-accent-primary font-bold uppercase text-lg tracking-[0.3em] hover:bg-accent-secondary hover:text-white transition-all active:scale-95 glitch-hover shadow-[4px_4px_0_var(--color-accent-primary)] hover:translate-y-1 hover:translate-x-1 hover:shadow-none"
            >
              Reinitialize
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
