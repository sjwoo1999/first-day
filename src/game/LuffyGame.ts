/**
 * LuffyGame 클래스 - 게임의 메인 진입점
 * React 컴포넌트와 게임 로직을 연결하는 브리지 역할
 */

import { GameManager } from './modules/GameManager';
import { GameConfig, GameStats } from './types';

export class LuffyGame {
  private gameManager: GameManager;
  private isInitialized: boolean = false;

  constructor() {
    this.gameManager = new GameManager();
  }

  /**
   * 게임 초기화
   */
  async initGame(canvasId: string, config: GameConfig): Promise<void> {
    try {
      await this.gameManager.initGame(canvasId, config);
      this.isInitialized = true;
    } catch (error) {
      console.error('Failed to initialize LuffyGame:', error);
      throw error;
    }
  }

  /**
   * 게임 시작
   */
  startGame(): void {
    if (!this.isInitialized) {
      throw new Error('Game not initialized. Call initGame() first.');
    }
    this.gameManager.startGame();
  }

  /**
   * 게임 일시정지/재개
   */
  togglePause(): void {
    if (!this.isInitialized) {
      throw new Error('Game not initialized. Call initGame() first.');
    }
    this.gameManager.togglePause();
  }

  /**
   * 게임 리셋
   */
  resetGame(): void {
    if (!this.isInitialized) {
      throw new Error('Game not initialized. Call initGame() first.');
    }
    this.gameManager.resetGame();
  }

  /**
   * 게임 통계 반환
   */
  getStats(): GameStats {
    if (!this.isInitialized) {
      return {
        score: 0,
        time: 0,
        level: { currentLevel: 1, nextLevel: 2, progressToNext: 0, timeToNext: 30000 },
        hp: 3
      };
    }
    return this.gameManager.getStats();
  }

  /**
   * 게임 상태 반환
   */
  getGameState(): { isRunning: boolean; isPaused: boolean; isGameOver: boolean } {
    if (!this.isInitialized) {
      return { isRunning: false, isPaused: false, isGameOver: false };
    }
    return this.gameManager.getGameState();
  }

  /**
   * 게임 설정 업데이트
   */
  updateConfig(config: Partial<GameConfig>): void {
    if (!this.isInitialized) {
      throw new Error('Game not initialized. Call initGame() first.');
    }
    this.gameManager.updateConfig(config);
  }

  /**
   * 게임 리소스 정리
   */
  destroy(): void {
    if (this.isInitialized) {
      this.gameManager.destroy();
      this.isInitialized = false;
    }
  }

  /**
   * 초기화 상태 반환
   */
  getIsInitialized(): boolean {
    return this.isInitialized;
  }
}