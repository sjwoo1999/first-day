/**
 * GameManager 모듈 - 게임의 핵심 관리자
 * 게임의 생명 주기를 총괄하고 모든 모듈을 조율
 */

import { Player } from './Player';
import { EnemyManager } from './EnemyManager';
import { CollisionDetector } from './CollisionDetector';
import { InputManager } from './InputManager';
import { ScoreManager } from './ScoreManager';
import { Timer } from './Timer';
import { UIManager } from './UIManager';
import { LevelManager } from './LevelManager';
import { GameConfig, GameState, GameStats, GameEvent, GameEventCallback } from '../types';

export class GameManager {
  private player!: Player;
  private enemyManager!: EnemyManager;
  private inputManager!: InputManager;
  private scoreManager!: ScoreManager;
  private timer!: Timer;
  private uiManager!: UIManager;
  private levelManager!: LevelManager;
  
  private gameState: GameState;
  private config!: GameConfig;
  private canvas!: HTMLCanvasElement;
  
  private gameLoopId: number | null = null;
  private lastFrameTime: number = 0;
  private eventCallbacks: Map<GameEvent, GameEventCallback[]> = new Map();
  private lastSpacePress: number = 0;
  private spaceCooldown: number = 300; // 300ms 쿨다운

  constructor() {
    this.gameState = {
      isRunning: false,
      isPaused: false,
      isGameOver: false,
      score: 0,
      elapsedTime: 0,
      level: 1
    };
  }

  /**
   * 게임 초기화
   */
  async initGame(canvasId: string, config: GameConfig): Promise<void> {
    try {
      // 캔버스 설정
      this.canvas = document.getElementById(canvasId) as HTMLCanvasElement;
      if (!this.canvas) {
        throw new Error(`Canvas with id '${canvasId}' not found`);
      }

      this.config = config;
      this.canvas.width = config.canvasWidth;
      this.canvas.height = config.canvasHeight;

      // 모듈 초기화
      this.player = new Player(config.canvasWidth, config.canvasHeight, config.initialHP);
      this.enemyManager = new EnemyManager(config.canvasWidth, config.canvasHeight, config);
      this.inputManager = new InputManager(this.canvas);
      this.scoreManager = new ScoreManager();
      this.timer = new Timer();
      this.uiManager = new UIManager(this.canvas);
      this.levelManager = new LevelManager();

      // 이미지 로드
      await this.uiManager.loadImages();

      // 모바일 컨트롤 설정
      if (this.inputManager.getIsMobile()) {
        this.inputManager.renderMobileControls();
      }

      // 이벤트 콜백 초기화
      this.initializeEventCallbacks();

      this.emitEvent('gameStart');
    } catch (error) {
      console.error('Game initialization failed:', error);
      throw error;
    }
  }

  /**
   * 게임 시작
   */
  startGame(): void {
    if (this.gameState.isGameOver) {
      this.resetGame();
    }

    this.gameState.isRunning = true;
    this.gameState.isPaused = false;
    this.gameState.isGameOver = false;

    this.timer.start();
    this.lastFrameTime = performance.now();
    this.gameLoop();

    this.emitEvent('gameStart');
  }

  /**
   * 게임 일시정지/재개
   */
  togglePause(): void {
    if (!this.gameState.isRunning) return;

    const currentTime = Date.now();
    if (currentTime - this.lastSpacePress < this.spaceCooldown) {
      return; // 쿨다운 중
    }
    this.lastSpacePress = currentTime;

    if (this.gameState.isPaused) {
      this.gameState.isPaused = false;
      this.timer.resume();
      this.lastFrameTime = performance.now();
      this.gameLoop();
      this.emitEvent('gameResume');
    } else {
      this.gameState.isPaused = true;
      this.timer.pause();
      if (this.gameLoopId) {
        cancelAnimationFrame(this.gameLoopId);
        this.gameLoopId = null;
      }
      this.emitEvent('gamePause');
    }
  }

  /**
   * 게임 리셋
   */
  resetGame(): void {
    // 게임 상태 초기화
    this.gameState = {
      isRunning: false,
      isPaused: false,
      isGameOver: false,
      score: 0,
      elapsedTime: 0,
      level: 1
    };

    // 모듈 리셋
    this.player.reset();
    this.enemyManager.clearAllEnemies();
    this.scoreManager.resetScore();
    this.timer.reset();
    this.inputManager.reset();

    // 게임 루프 정지
    if (this.gameLoopId) {
      cancelAnimationFrame(this.gameLoopId);
      this.gameLoopId = null;
    }
  }

  /**
   * 게임 종료
   */
  private gameOver(): void {
    this.gameState.isRunning = false;
    this.gameState.isGameOver = true;
    this.timer.stop();

    if (this.gameLoopId) {
      cancelAnimationFrame(this.gameLoopId);
      this.gameLoopId = null;
    }

    this.emitEvent('gameOver', {
      finalScore: this.scoreManager.getScore(),
      elapsedTime: this.timer.getElapsedTime(),
      levelInfo: this.levelManager.getLevelInfo(this.timer.getElapsedTime())
    });
  }

  /**
   * 게임 루프
   */
  private gameLoop(): void {
    if (!this.gameState.isRunning || this.gameState.isPaused) return;

    const currentTime = performance.now();
    const deltaTime = currentTime - this.lastFrameTime;
    this.lastFrameTime = currentTime;

    // 게임 업데이트
    this.update(deltaTime);
    
    // 렌더링
    this.render();

    // 다음 프레임 예약
    this.gameLoopId = requestAnimationFrame(() => this.gameLoop());
  }

  /**
   * 게임 업데이트
   */
  private update(deltaTime: number): void {
    // 입력 처리
    const direction = this.inputManager.getDirection();
    this.player.move(direction);

    // 스페이스바/터치 입력 처리 (쿨다운 적용)
    if (this.inputManager.isSpaceOrTouchPressed()) {
      const currentTime = Date.now();
      if (currentTime - this.lastSpacePress >= this.spaceCooldown) {
        this.lastSpacePress = currentTime;
        
        if (this.gameState.isGameOver) {
          this.startGame();
        } else if (!this.gameState.isRunning) {
          this.startGame();
        } else {
          this.togglePause();
        }
      }
    }

    // 게임 시간 업데이트
    this.gameState.elapsedTime = this.timer.getElapsedTime();

    // 게임 시간 초과 체크
    if (this.gameState.elapsedTime >= this.config.gameDuration) {
      this.gameOver();
      return;
    }

    // 레벨 정보 업데이트
    const levelInfo = this.levelManager.getLevelInfo(this.gameState.elapsedTime);
    this.gameState.level = levelInfo.currentLevel;

    // 난이도 조절
    this.enemyManager.increaseDifficulty(this.gameState.elapsedTime);

    // 적 생성 및 업데이트
    this.enemyManager.spawnEnemy(deltaTime);
    this.enemyManager.updateEnemies(deltaTime);

    // 충돌 감지
    const collisionResult = CollisionDetector.checkCollision(
      this.player.getBounds(),
      this.enemyManager.getEnemies()
    );

    if (collisionResult.hasCollision) {
      this.handleCollision(collisionResult.collidedEnemyId);
    }

    // 화면 밖으로 나간 적들에 대한 점수 추가
    this.updateScoreFromEnemies();

    // 플레이어 생존 체크
    if (!this.player.isAlive()) {
      this.gameOver();
    }
  }

  /**
   * 충돌 처리
   */
  private handleCollision(enemyId?: string): void {
    if (!enemyId) return;

    // 플레이어 데미지
    this.player.takeDamage(1);
    
    // 충돌한 적 제거
    this.enemyManager.removeEnemy(enemyId);

    // 점수 감소 (선택적)
    // this.scoreManager.addScore(-100);

    this.emitEvent('playerHit', { enemyId, playerHP: this.player.getHP() });
  }

  /**
   * 적들로부터 점수 업데이트
   */
  private updateScoreFromEnemies(): void {
    const levelInfo = this.levelManager.getLevelInfo(this.gameState.elapsedTime);
    const scoreMultiplier = this.levelManager.getScoreMultiplier(levelInfo.currentLevel);
    
    // 시간 기반 점수 추가 (생존 보너스) - 1초마다
    const currentSecond = Math.floor(this.gameState.elapsedTime / 1000);
    const previousSecond = Math.floor((this.gameState.elapsedTime - 16) / 1000);
    
    if (currentSecond !== previousSecond && currentSecond > 0) {
      // 레벨이 높을수록 더 많은 점수
      const survivalBonus = Math.floor(5 * scoreMultiplier * (1 + levelInfo.currentLevel * 0.1));
      this.scoreManager.addScore(survivalBonus, true);
    }
  }

  /**
   * 게임 렌더링
   */
  private render(): void {
    this.uiManager.clearScreen();

    if (this.gameState.isGameOver) {
      const levelInfo = this.levelManager.getLevelInfo(this.gameState.elapsedTime);
      this.uiManager.renderGameOverScreen(
        this.scoreManager.getScore(),
        this.gameState.elapsedTime,
        levelInfo
      );
    } else if (!this.gameState.isRunning) {
      this.uiManager.renderStartScreen();
    } else if (this.gameState.isPaused) {
      this.uiManager.renderPauseScreen();
    } else {
      // 게임 플레이 렌더링
      this.uiManager.renderBackground();
      this.uiManager.renderPlayer(this.player.getState());
      this.uiManager.renderEnemies(this.enemyManager.getEnemies());
      
      // 게임 통계 렌더링
      const stats = this.getStats();
      this.uiManager.renderGameStats(stats);
    }
  }

  /**
   * 게임 통계 반환
   */
  getStats(): GameStats {
    const levelInfo = this.levelManager.getLevelInfo(this.gameState.elapsedTime);
    
    return {
      score: this.scoreManager.getScore(),
      time: this.gameState.elapsedTime,
      level: levelInfo,
      hp: this.player.getHP()
    };
  }

  /**
   * 이벤트 콜백 등록
   */
  onEvent(event: GameEvent, callback: GameEventCallback): void {
    if (!this.eventCallbacks.has(event)) {
      this.eventCallbacks.set(event, []);
    }
    this.eventCallbacks.get(event)!.push(callback);
  }

  /**
   * 이벤트 발생
   */
  private emitEvent(event: GameEvent, data?: unknown): void {
    const callbacks = this.eventCallbacks.get(event);
    if (callbacks) {
      callbacks.forEach(callback => callback(data));
    }
  }

  /**
   * 이벤트 콜백 초기화
   */
  private initializeEventCallbacks(): void {
    // 기본 이벤트 처리
    this.onEvent('playerHit', (data) => {
      console.log('Player hit!', data);
    });

    this.onEvent('gameOver', (data) => {
      console.log('Game Over!', data);
    });
  }

  /**
   * 게임 리소스 정리
   */
  destroy(): void {
    if (this.gameLoopId) {
      cancelAnimationFrame(this.gameLoopId);
      this.gameLoopId = null;
    }

    this.inputManager.destroy();
    this.eventCallbacks.clear();
  }

  /**
   * 게임 설정 업데이트
   */
  updateConfig(newConfig: Partial<GameConfig>): void {
    this.config = { ...this.config, ...newConfig };
    
    // 캔버스 크기 업데이트
    if (newConfig.canvasWidth || newConfig.canvasHeight) {
      this.canvas.width = this.config.canvasWidth;
      this.canvas.height = this.config.canvasHeight;
      this.uiManager.updateCanvasSize(this.config.canvasWidth, this.config.canvasHeight);
      this.player.updateCanvasSize(this.config.canvasWidth, this.config.canvasHeight);
      this.enemyManager.updateCanvasSize(this.config.canvasWidth, this.config.canvasHeight);
    }

    // 적 설정 업데이트
    if (newConfig.enemySpeed || newConfig.enemySpawnRate) {
      this.enemyManager.updateConfig(newConfig);
    }
  }

  /**
   * 게임 상태 반환
   */
  getGameState(): GameState {
    return { ...this.gameState };
  }

  /**
   * 게임 설정 반환
   */
  getConfig(): GameConfig {
    return { ...this.config };
  }
}