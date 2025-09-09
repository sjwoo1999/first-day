/**
 * 게임 관련 타입 정의
 */

// 기본 게임 오브젝트 인터페이스
export interface GameObject {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  velocityX: number;
  velocityY: number;
}

// 플레이어 관련 타입
export interface PlayerState {
  x: number;
  y: number;
  width: number;
  height: number;
  hp: number;
  maxHp: number;
  speed: number;
  isAlive: boolean;
}

// 적(아카이누) 관련 타입
export interface EnemyState {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  velocityY: number;
  isActive: boolean;
}

// 게임 설정 타입
export interface GameConfig {
  canvasWidth: number;
  canvasHeight: number;
  playerSpeed: number;
  enemySpeed: number;
  enemySpawnRate: number; // 밀리초
  initialHP: number;
  gameDuration: number; // 밀리초
}

// 게임 상태 타입
export interface GameState {
  isRunning: boolean;
  isPaused: boolean;
  isGameOver: boolean;
  score: number;
  elapsedTime: number;
  level: number;
}

// 레벨 정보 타입
export interface LevelInfo {
  currentLevel: number;
  nextLevel: number;
  progressToNext: number;
  timeToNext: number;
}

// 입력 방향 타입
export type Direction = 'left' | 'right' | 'none';

// 충돌 감지 결과 타입
export interface CollisionResult {
  hasCollision: boolean;
  collidedEnemyId?: string;
}

// 게임 통계 타입
export interface GameStats {
  score: number;
  time: number;
  level: LevelInfo;
  hp: number;
}

// 이미지 로드 상태 타입
export interface ImageAssets {
  player: HTMLImageElement | null;
  enemy: HTMLImageElement | null;
  background: HTMLImageElement | null;
}

// 모바일 컨트롤 타입
export interface MobileControls {
  leftButton: HTMLButtonElement | null;
  rightButton: HTMLButtonElement | null;
  isLeftPressed: boolean;
  isRightPressed: boolean;
}

// 게임 이벤트 타입
export type GameEvent = 
  | 'gameStart'
  | 'gamePause'
  | 'gameResume'
  | 'gameOver'
  | 'playerHit'
  | 'enemySpawned'
  | 'enemyDestroyed'
  | 'scoreUpdated'
  | 'levelUp';

// 게임 이벤트 콜백 타입
export type GameEventCallback = (data?: unknown) => void;