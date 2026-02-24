export enum GameState {
  START = 'START',
  INTRO = 'INTRO',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER',
}

export enum ObstacleType {
  CAR = 'CAR',
  TRUCK = 'TRUCK',
  MOTO = 'MOTO',
}

export interface Obstacle {
  id: number;
  type: ObstacleType;
  x: number; // Percentage 0-100
  y: number; // Percentage 0-100
  speed: number;
  lane: number;
  width: number;
  height: number;
  passed: boolean;
  // Lane changing logic
  targetLane?: number;
  originalLaneX?: number;
  laneChangeProgress?: number;
}

export interface PopText {
  id: number;
  text: string;
  subText?: string;
  x: number;
  y: number;
  color: string;
  life: number;
  scale: number;
}

export interface GameStats {
  score: number;
  highScore: number;
  combo: number;
  maxCombo: number;
  nearMisses: number;
  distance: number;
}