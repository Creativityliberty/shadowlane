import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  GameState, Obstacle, ObstacleType, PopText, GameStats 
} from './types';
import { 
  GAME_SPEED_BASE, MAX_SPEED, PLAYER_WIDTH, PLAYER_HEIGHT, PLAYER_Y_POS, 
  LANE_COUNT, LANE_WIDTH, CAR_WIDTH, CAR_HEIGHT, TRUCK_WIDTH, TRUCK_HEIGHT, 
  MOTO_WIDTH, MOTO_HEIGHT, COLORS, SPAWN_RATE_INITIAL, MIN_SPAWN_RATE 
} from './constants';
import { RoadLayer } from './components/RoadLayer';
import { UILayer } from './components/UILayer';
import { BridgeSilhouette } from './components/BridgeSilhouette';
import { RainEffect } from './components/RainEffect';
import { MenuScreen } from './components/MenuScreen';
import { GameOverScreen } from './components/GameOverScreen';

const App: React.FC = () => {
  // --- State ---
  const [gameState, setGameState] = useState<GameState>(GameState.START);
  const [introProgress, setIntroProgress] = useState(0); // 0 -> 1 for intro animation
  const [playerX, setPlayerX] = useState(50); // Center
  const [obstacles, setObstacles] = useState<Obstacle[]>([]);
  const [popTexts, setPopTexts] = useState<PopText[]>([]);
  const [roadOffset, setRoadOffset] = useState(0);
  
  const [stats, setStats] = useState<GameStats>({
    score: 0,
    highScore: 0,
    combo: 0,
    maxCombo: 0,
    nearMisses: 0,
    distance: 0
  });

  const [isShadowRush, setIsShadowRush] = useState(false);

  // --- Refs for Game Loop ---
  const requestRef = useRef<number>(0);
  const frameCountRef = useRef(0);
  const spawnTimerRef = useRef(0);
  const currentSpeedRef = useRef(GAME_SPEED_BASE);
  const introTimeRef = useRef(0);
  
  // Input refs
  const keysPressed = useRef<{ [key: string]: boolean }>({});
  const touchStartX = useRef<number | null>(null);

  // --- Helpers ---
  const addPopText = (text: string, subText: string, x: number, y: number, color: string) => {
    const newPop: PopText = {
      id: Date.now() + Math.random(),
      text,
      subText,
      x,
      y,
      color,
      life: 1.0,
      scale: 1,
    };
    setPopTexts(prev => [...prev, newPop]);
  };

  const spawnObstacle = () => {
    const lane = Math.floor(Math.random() * LANE_COUNT);
    const laneCenter = (lane * LANE_WIDTH) + (LANE_WIDTH / 2);
    
    const rand = Math.random();
    let type = ObstacleType.CAR;
    let width = CAR_WIDTH;
    let height = CAR_HEIGHT;
    let speed = 1.0;

    if (rand > 0.8) {
        type = ObstacleType.TRUCK;
        width = TRUCK_WIDTH;
        height = TRUCK_HEIGHT;
        speed = 0.8; 
    } else if (rand < 0.25) {
        type = ObstacleType.MOTO;
        width = MOTO_WIDTH;
        height = MOTO_HEIGHT;
        speed = 1.4; // Fast
    }

    const newObstacle: Obstacle = {
      id: Date.now() + Math.random(),
      type,
      lane,
      x: laneCenter,
      y: -30, 
      speed,
      width,
      height,
      passed: false,
    };

    setObstacles(prev => [...prev, newObstacle]);
  };

  // --- Game Loop ---
  const update = useCallback((time: number) => {
    // INTRO LOGIC
    if (gameState === GameState.INTRO) {
        introTimeRef.current += 0.015; // Speed of intro
        setIntroProgress(Math.min(1, introTimeRef.current));
        
        if (introTimeRef.current >= 1.2) { // Allow a bit of settle time
             setGameState(GameState.PLAYING);
        }
        requestRef.current = requestAnimationFrame(() => update(performance.now()));
        return;
    }

    if (gameState !== GameState.PLAYING) return;
    
    // PLAYING LOGIC
    
    // 1. Player Movement
    let moveDir = 0;
    if (keysPressed.current['ArrowLeft'] || keysPressed.current['a']) moveDir = -1;
    if (keysPressed.current['ArrowRight'] || keysPressed.current['d']) moveDir = 1;
    
    if (moveDir !== 0) {
      setPlayerX(prev => {
        const next = prev + (moveDir * 1.5); 
        return Math.max(5, Math.min(95, next));
      });
    }

    // 2. Road Scrolling
    const rushMultiplier = isShadowRush ? 1.5 : 1.0;
    setRoadOffset(prev => (prev + (currentSpeedRef.current * rushMultiplier * 2)) % 50);

    // 3. Stats & Speed Ramp
    frameCountRef.current++;
    setStats(prev => ({...prev, distance: prev.distance + currentSpeedRef.current}));
    
    if (frameCountRef.current % 600 === 0 && currentSpeedRef.current < MAX_SPEED) {
        currentSpeedRef.current += 0.05;
    }

    // Shadow Rush Logic
    if (stats.combo >= 10 && !isShadowRush) {
        setIsShadowRush(true);
        addPopText("SHADOW RUSH!", "MAX SPEED", 50, 50, COLORS.secondary);
    }
    if (stats.combo < 10 && isShadowRush) setIsShadowRush(false);

    // Shadow Chain Text
    if (stats.combo > 0 && stats.combo % 5 === 0 && frameCountRef.current % 30 === 0) {
        // Debounce slightly or just trigger once via effect? 
        // Logic inside loop runs every frame, so we need a cleaner trigger.
        // Simplified: handled in the obstacle pass logic
    }

    // 4. Spawning
    spawnTimerRef.current++;
    let currentSpawnRate = Math.max(MIN_SPAWN_RATE, SPAWN_RATE_INITIAL - (currentSpeedRef.current * 20));
    if (isShadowRush) currentSpawnRate *= 0.7; // Spawn faster in rush

    if (spawnTimerRef.current > currentSpawnRate) {
        spawnObstacle();
        spawnTimerRef.current = 0;
    }

    // 5. Obstacle Logic
    setObstacles(prevObstacles => {
      const nextObstacles: Obstacle[] = [];
      let collisionDetected = false;

      prevObstacles.forEach(obs => {
        // AI: MOTO SLALOM
        if (obs.type === ObstacleType.MOTO && obs.y > 10 && obs.y < 60) {
            // Chance to start changing lane
            if (obs.targetLane === undefined && Math.random() < 0.02) {
                const direction = Math.random() > 0.5 ? 1 : -1;
                const newLane = obs.lane + direction;
                if (newLane >= 0 && newLane < LANE_COUNT) {
                    obs.targetLane = newLane;
                    obs.originalLaneX = obs.x;
                    obs.laneChangeProgress = 0;
                }
            }
        }

        // Handle Lane Change Lerp
        if (obs.targetLane !== undefined && obs.originalLaneX !== undefined && obs.laneChangeProgress !== undefined) {
             obs.laneChangeProgress += 0.05;
             const targetX = (obs.targetLane * LANE_WIDTH) + (LANE_WIDTH / 2);
             
             // Smoothstep lerp
             const t = obs.laneChangeProgress;
             const smoothT = t * t * (3 - 2 * t);
             
             obs.x = obs.originalLaneX + (targetX - obs.originalLaneX) * smoothT;

             if (obs.laneChangeProgress >= 1) {
                 obs.lane = obs.targetLane;
                 obs.targetLane = undefined;
                 obs.originalLaneX = undefined;
                 obs.laneChangeProgress = undefined;
             }
        }

        // Move
        const obsSpeed = (currentSpeedRef.current * obs.speed * rushMultiplier);
        obs.y += obsSpeed;

        // Collision Check
        const pLeft = playerX - (PLAYER_WIDTH / 2) + 2; 
        const pRight = playerX + (PLAYER_WIDTH / 2) - 2;
        const pTop = PLAYER_Y_POS - (PLAYER_HEIGHT / 2) + 2;
        const pBottom = PLAYER_Y_POS + (PLAYER_HEIGHT / 2) - 2;

        const oLeft = obs.x - (obs.width / 2);
        const oRight = obs.x + (obs.width / 2);
        const oTop = obs.y;
        const oBottom = obs.y + obs.height;

        if (pLeft < oRight && pRight > oLeft && pTop < oBottom && pBottom > oTop) {
            collisionDetected = true;
        }

        // Scoring & Passing
        if (!obs.passed && obs.y > PLAYER_Y_POS + 10) {
            obs.passed = true;
            
            // Near Miss Check
            const centerDist = Math.abs(playerX - obs.x);
            const isNearMiss = centerDist < (obs.width / 2) + (PLAYER_WIDTH / 2) + 6; 
            
            if (isNearMiss) {
                 setStats(s => ({
                    ...s, 
                    score: s.score + 500,
                    nearMisses: s.nearMisses + 1,
                    combo: s.combo + 1
                 }));
                 addPopText("JUST FRAME!", "+500", 50, 40, COLORS.gold);
            } else {
                 setStats(s => {
                    const newCombo = s.combo + 1;
                    if (newCombo % 5 === 0) {
                       addPopText("SHADOW CHAIN!", "KEEP IT UP", playerX, PLAYER_Y_POS - 20, COLORS.secondary);
                    }
                    return { ...s, score: s.score + 100, combo: newCombo };
                 });
                 const comboTexts = ["DODGE", "NICE", "SMOOTH", "SHADOW"];
                 const txt = comboTexts[Math.floor(Math.random() * comboTexts.length)];
                 addPopText(txt, `+100`, playerX, PLAYER_Y_POS - 15, COLORS.primary);
            }
        }

        if (obs.y < 120) {
            nextObstacles.push(obs);
        }
      });

      if (collisionDetected) {
          setGameState(GameState.GAME_OVER);
      }
      return nextObstacles;
    });

    // 6. Pop Text Lifecycle
    setPopTexts(prev => prev.filter(p => p.life > 0).map(p => ({
        ...p,
        y: p.y - 0.5, 
        life: p.life - 0.02
    })));

    requestRef.current = requestAnimationFrame(() => update(performance.now()));
  }, [gameState, playerX, isShadowRush, stats.combo]);

  // --- Input Handlers ---
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => { keysPressed.current[e.key] = true; };
    const handleKeyUp = (e: KeyboardEvent) => { keysPressed.current[e.key] = false; };
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const currentX = e.touches[0].clientX;
    const diff = currentX - touchStartX.current;
    
    const sensitivity = 0.2;
    setPlayerX(prev => {
        const next = prev + (diff * sensitivity);
        return Math.max(5, Math.min(95, next));
    });
    
    touchStartX.current = currentX;
  };

  const handleTouchEnd = () => {
    touchStartX.current = null;
  };

  // --- Lifecycle ---
  useEffect(() => {
    if (gameState === GameState.PLAYING || gameState === GameState.INTRO) {
        requestRef.current = requestAnimationFrame(() => update(performance.now()));
    } else {
        if (requestRef.current) cancelAnimationFrame(requestRef.current);
    }
    return () => { if(requestRef.current) cancelAnimationFrame(requestRef.current); };
  }, [gameState, update]);

  useEffect(() => {
     if (stats.combo > stats.maxCombo) {
         setStats(s => ({...s, maxCombo: s.combo}));
     }
  }, [stats.combo, stats.maxCombo]);


  // --- Actions ---
  const startGame = () => {
    setStats({ score: 0, highScore: stats.highScore, combo: 0, maxCombo: 0, nearMisses: 0, distance: 0 });
    setObstacles([]);
    setPopTexts([]);
    setPlayerX(50);
    frameCountRef.current = 0;
    currentSpeedRef.current = GAME_SPEED_BASE;
    spawnTimerRef.current = 0;
    
    // Start Intro Sequence
    introTimeRef.current = 0;
    setIntroProgress(0);
    setGameState(GameState.INTRO);
  };

  const goToMenu = () => {
      if (stats.score > stats.highScore) {
          setStats(s => ({...s, highScore: s.score}));
      }
      setGameState(GameState.START);
  };

  return (
    <div 
      className="relative w-full h-screen bg-black overflow-hidden select-none"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div className="scanlines" />
      
      {/* Background/Game World */}
      <RoadLayer 
        playerX={playerX} 
        obstacles={obstacles} 
        popTexts={popTexts}
        roadOffset={roadOffset}
        isShadowRush={isShadowRush}
        introProgress={introProgress}
      />
      
      {/* Bridge/Man visual */}
      <BridgeSilhouette 
        playerX={playerX} 
        isGameOver={gameState === GameState.GAME_OVER} 
        introProgress={introProgress}
      />
      
      {/* Weather */}
      <RainEffect />

      {/* UI & Screens */}
      {gameState === GameState.START && (
        <MenuScreen onStart={startGame} highScore={stats.highScore} />
      )}

      {/* Show UI only during Playing or Game Over, hide during Intro */}
      <UILayer 
         stats={stats} 
         isShadowRush={isShadowRush} 
         visible={gameState === GameState.PLAYING || gameState === GameState.GAME_OVER}
      />

      {gameState === GameState.GAME_OVER && (
        <GameOverScreen stats={stats} onRestart={startGame} onMenu={goToMenu} />
      )}
    </div>
  );
};

export default App;