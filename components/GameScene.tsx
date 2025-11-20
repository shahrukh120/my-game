import React, { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Stars, Text } from '@react-three/drei';
import * as THREE from 'three';
import { BallData } from '../types';

// --- Constants ---
const PADDLE_WIDTH = 3;
const PADDLE_HEIGHT = 0.5;
const PADDLE_DEPTH = 1;
const BOUNDARY = 8;
const SPAWN_Y = 10;
const CAUGHT_Y = -4; // Height of paddle
const LOSE_Y = -6;

// --- Components ---

const Paddle: React.FC<{ x: number }> = ({ x }) => {
  return (
    <mesh position={[x, CAUGHT_Y, 0]} castShadow receiveShadow>
      <boxGeometry args={[PADDLE_WIDTH, PADDLE_HEIGHT, PADDLE_DEPTH]} />
      <meshStandardMaterial 
        color="#00ffff" 
        emissive="#0088aa"
        emissiveIntensity={0.5}
        roughness={0.1}
        metalness={0.8}
      />
      <pointLight position={[0, 1, 0]} intensity={2} distance={5} color="#00ffff" />
    </mesh>
  );
};

const Ball: React.FC<{ data: BallData }> = ({ data }) => {
  return (
    <mesh position={[data.x, data.y, 0]} castShadow>
      <sphereGeometry args={[0.4, 32, 32]} />
      <meshStandardMaterial 
        color={data.color} 
        emissive={data.color}
        emissiveIntensity={0.8}
      />
    </mesh>
  );
};

// --- Main Game Logic Component (inside Canvas) ---
interface GameLogicProps {
  isPlaying: boolean;
  score: number;
  onScore: () => void;
  onGameOver: () => void;
}

const GameLogic: React.FC<GameLogicProps> = ({ isPlaying, score, onScore, onGameOver }) => {
  const { viewport, pointer } = useThree();
  const [paddleX, setPaddleX] = useState(0);
  const [balls, setBalls] = useState<BallData[]>([]);
  const lastSpawnTime = useRef(0);
  
  // Reset game state when starting
  useEffect(() => {
    if (isPlaying) {
      setBalls([]);
    }
  }, [isPlaying]);

  // Calculate difficulty based on score thresholds
  const getDifficulty = (currentScore: number) => {
    if (currentScore >= 30) return { speedMult: 2.2, interval: 500 };
    if (currentScore >= 20) return { speedMult: 1.8, interval: 800 };
    if (currentScore >= 10) return { speedMult: 1.4, interval: 1100 };
    return { speedMult: 1.0, interval: 1500 };
  };

  useFrame((state) => {
    if (!isPlaying) return;

    const time = state.clock.getElapsedTime() * 1000;
    const { speedMult, interval } = getDifficulty(score);

    // 1. Update Paddle Position based on mouse
    // Map pointer.x (-1 to 1) to viewport width
    const targetX = (pointer.x * viewport.width) / 2;
    // Clamp paddle within boundaries
    const clampedX = Math.max(-BOUNDARY + PADDLE_WIDTH/2, Math.min(BOUNDARY - PADDLE_WIDTH/2, targetX));
    // Smooth movement (lerp)
    setPaddleX((prev) => THREE.MathUtils.lerp(prev, clampedX, 0.2));

    // 2. Spawn Balls
    if (time - lastSpawnTime.current > interval) {
      const id = Math.random().toString(36).substring(7);
      const randomX = (Math.random() * (BOUNDARY * 2)) - BOUNDARY;
      const colors = ['#ff00ff', '#ffff00', '#00ff00', '#ff0000', '#ffffff'];
      const color = colors[Math.floor(Math.random() * colors.length)];
      
      const newBall: BallData = {
        id,
        x: randomX,
        y: SPAWN_Y,
        // Base speed random range + multiplier from difficulty
        speed: (Math.random() * 0.05 + 0.12) * speedMult,
        color
      };

      setBalls((prev) => [...prev, newBall]);
      lastSpawnTime.current = time;
    }

    // 3. Update Balls & Collision
    setBalls((prevBalls) => {
        const nextBalls: BallData[] = [];
        let caught = false;
        let lost = false;

        prevBalls.forEach(ball => {
            // Move ball
            ball.y -= ball.speed;
            ball.speed += 0.002; // Gravity acceleration

            // Check Catch
            // Ball is at paddle height range
            if (ball.y <= CAUGHT_Y + PADDLE_HEIGHT/2 && ball.y >= CAUGHT_Y - PADDLE_HEIGHT/2) {
                // Check horizontal overlap
                const dist = Math.abs(ball.x - paddleX);
                if (dist < PADDLE_WIDTH / 2 + 0.4) { // 0.4 is ball radius
                    caught = true;
                    return; // Remove ball
                }
            }

            // Check Miss
            if (ball.y < LOSE_Y) {
                lost = true;
            } else {
                nextBalls.push(ball);
            }
        });

        if (caught) onScore();
        if (lost) onGameOver();

        return lost ? [] : nextBalls; // Clear balls if game over to prevent multiple triggers
    });
  });

  return (
    <>
      <Paddle x={paddleX} />
      {balls.map((b) => (
        <Ball key={b.id} data={b} />
      ))}
    </>
  );
};

// --- Main Exported Component ---
interface GameSceneProps {
  isPlaying: boolean;
  score: number;
  onScore: () => void;
  onGameOver: () => void;
}

export const GameScene: React.FC<GameSceneProps> = (props) => {
  return (
    <div className="absolute inset-0 z-0 bg-slate-900">
      <Canvas shadows camera={{ position: [0, 0, 12], fov: 50 }}>
        <color attach="background" args={['#0f172a']} />
        
        {/* Lighting */}
        <ambientLight intensity={0.4} />
        <directionalLight 
            position={[5, 10, 5]} 
            intensity={1} 
            castShadow 
            shadow-mapSize={[1024, 1024]} 
        />
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        
        {/* Game World */}
        <GameLogic {...props} />

        {/* Floor Grid for aesthetic depth */}
        <gridHelper position={[0, -8, 0]} args={[30, 30, 0xff00ff, 0x444444]} />
        
        {/* Post Processing aesthetics can be mimicked with simple fog */}
        <fog attach="fog" args={['#0f172a', 5, 30]} />
      </Canvas>
    </div>
  );
};