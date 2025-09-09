/**
 * EnemyManager 모듈 - 아카이누 오브젝트 관리
 * public/akainu.png 이미지를 사용하여 렌더링
 */

import { EnemyState, GameConfig } from '../types';

export class EnemyManager {
  private enemies: EnemyState[] = [];
  private canvasWidth: number;
  private canvasHeight: number;
  private config: GameConfig;
  private lastSpawnTime: number = 0;
  private enemyIdCounter: number = 0;

  constructor(canvasWidth: number, canvasHeight: number, config: GameConfig) {
    this.canvasWidth = canvasWidth;
    this.canvasHeight = canvasHeight;
    this.config = config;
  }

  /**
   * 적 오브젝트 생성
   * @param _deltaTime 프레임 간 시간 차이
   */
  spawnEnemy(_deltaTime: number): void {
    const currentTime = Date.now();
    
    // 스폰 간격 체크
    if (currentTime - this.lastSpawnTime < this.config.enemySpawnRate) {
      return;
    }

    // 새로운 적 생성
    const enemy: EnemyState = {
      id: `enemy_${this.enemyIdCounter++}`,
      x: Math.random() * (this.canvasWidth - 40), // 적 크기 고려
      y: -40, // 화면 상단에서 시작
      width: 40,
      height: 40,
      velocityY: this.config.enemySpeed,
      isActive: true
    };

    this.enemies.push(enemy);
    this.lastSpawnTime = currentTime;
  }

  /**
   * 모든 적 오브젝트 업데이트
   * @param deltaTime 프레임 간 시간 차이
   */
  updateEnemies(deltaTime: number): void {
    // 적 이동 및 화면 밖으로 나간 적 제거
    this.enemies = this.enemies.filter(enemy => {
      if (!enemy.isActive) return false;

      // 적 이동
      enemy.y += enemy.velocityY * deltaTime;

      // 화면 하단을 벗어나면 제거
      if (enemy.y > this.canvasHeight) {
        return false;
      }

      return true;
    });
  }

  /**
   * 모든 활성 적 오브젝트 반환
   * @returns 활성 적 목록
   */
  getEnemies(): EnemyState[] {
    return this.enemies.filter(enemy => enemy.isActive);
  }

  /**
   * 특정 적 제거
   * @param enemyId 제거할 적의 ID
   */
  removeEnemy(enemyId: string): void {
    const enemyIndex = this.enemies.findIndex(enemy => enemy.id === enemyId);
    if (enemyIndex !== -1) {
      this.enemies[enemyIndex].isActive = false;
    }
  }

  /**
   * 모든 적 제거
   */
  clearAllEnemies(): void {
    this.enemies = [];
  }

  /**
   * 난이도 증가 (시간에 따른 속도 및 스폰 빈도 조절)
   * @param elapsedTime 경과 시간
   */
  increaseDifficulty(elapsedTime: number): void {
    // 기본 속도에서 시작하여 점진적으로 증가
    const baseSpeed = 2;
    const speedMultiplier = 1 + (elapsedTime / 30000) * 0.15; // 30초마다 15% 증가
    this.config.enemySpeed = Math.min(baseSpeed * speedMultiplier, 6); // 최대 속도 제한

    // 스폰 빈도는 점진적으로 감소 (더 자주 생성)
    const baseSpawnRate = 1000;
    const spawnRateMultiplier = Math.max(0.4, 1 - (elapsedTime / 45000) * 0.3); // 45초마다 30% 감소
    this.config.enemySpawnRate = Math.max(400, baseSpawnRate * spawnRateMultiplier);
  }

  /**
   * 적 개수 반환
   * @returns 활성 적 개수
   */
  getEnemyCount(): number {
    return this.enemies.filter(enemy => enemy.isActive).length;
  }

  /**
   * 캔버스 크기 업데이트
   * @param width 새로운 캔버스 너비
   * @param height 새로운 캔버스 높이
   */
  updateCanvasSize(width: number, height: number): void {
    this.canvasWidth = width;
    this.canvasHeight = height;
    
    // 화면 밖으로 나간 적들 제거
    this.enemies = this.enemies.filter(enemy => {
      return enemy.x >= 0 && enemy.x <= width - enemy.width &&
             enemy.y >= 0 && enemy.y <= height;
    });
  }

  /**
   * 게임 설정 업데이트
   * @param config 새로운 게임 설정
   */
  updateConfig(config: Partial<GameConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * 적 생성 간격 설정
   * @param spawnRate 새로운 스폰 간격 (밀리초)
   */
  setSpawnRate(spawnRate: number): void {
    this.config.enemySpawnRate = spawnRate;
  }

  /**
   * 적 속도 설정
   * @param speed 새로운 속도
   */
  setEnemySpeed(speed: number): void {
    this.config.enemySpeed = speed;
  }

  /**
   * 적 크기 설정
   * @param width 새로운 너비
   * @param height 새로운 높이
   */
  setEnemySize(width: number, height: number): void {
    this.enemies.forEach(enemy => {
      enemy.width = width;
      enemy.height = height;
    });
  }

  /**
   * 현재 설정 반환
   * @returns 현재 게임 설정
   */
  getConfig(): GameConfig {
    return { ...this.config };
  }

  /**
   * 적 통계 반환
   * @returns 적 관련 통계
   */
  getStats(): {
    totalEnemies: number;
    activeEnemies: number;
    averageSpeed: number;
    spawnRate: number;
  } {
    const activeEnemies = this.enemies.filter(enemy => enemy.isActive);
    const averageSpeed = activeEnemies.length > 0 
      ? activeEnemies.reduce((sum, enemy) => sum + enemy.velocityY, 0) / activeEnemies.length
      : 0;

    return {
      totalEnemies: this.enemies.length,
      activeEnemies: activeEnemies.length,
      averageSpeed,
      spawnRate: this.config.enemySpawnRate
    };
  }
}