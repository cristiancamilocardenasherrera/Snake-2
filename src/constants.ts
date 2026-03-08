import { Vector3 } from 'three';

export const GRID_SIZE = 20;
export const INITIAL_SNAKE = [
  new Vector3(0, 0, 0),
  new Vector3(-1, 0, 0),
  new Vector3(-2, 0, 0),
];
export const INITIAL_DIRECTION = new Vector3(1, 0, 0);
export const TICK_RATE = 150;
export const WIN_SCORE = 5000;
export const INITIAL_LIVES = 5;

export type GameState = 'START' | 'PLAYING' | 'GAME_OVER' | 'WIN';

export interface Position {
  x: number;
  y: number;
  z: number;
}
