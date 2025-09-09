/**
 * CollisionDetector 모듈 - 충돌 감지 시스템
 * 플레이어와 적 오브젝트 간의 충돌을 효율적으로 감지
 */

import { EnemyState, CollisionResult } from '../types';

export class CollisionDetector {
  /**
   * 두 사각형 간의 충돌 감지
   * @param rect1 첫 번째 사각형
   * @param rect2 두 번째 사각형
   * @returns 충돌 여부
   */
  private static checkRectCollision(
    rect1: { x: number; y: number; width: number; height: number },
    rect2: { x: number; y: number; width: number; height: number }
  ): boolean {
    return (
      rect1.x < rect2.x + rect2.width &&
      rect1.x + rect1.width > rect2.x &&
      rect1.y < rect2.y + rect2.height &&
      rect1.y + rect1.height > rect2.y
    );
  }

  /**
   * 플레이어와 적들 간의 충돌 감지
   * @param playerBounds 플레이어 충돌 영역
   * @param enemies 적 목록
   * @returns 충돌 결과
   */
  static checkCollision(
    playerBounds: { x: number; y: number; width: number; height: number },
    enemies: EnemyState[]
  ): CollisionResult {
    // 활성 적들만 필터링
    const activeEnemies = enemies.filter(enemy => enemy.isActive);

    for (const enemy of activeEnemies) {
      const enemyBounds = {
        x: enemy.x,
        y: enemy.y,
        width: enemy.width,
        height: enemy.height
      };

      if (this.checkRectCollision(playerBounds, enemyBounds)) {
        return {
          hasCollision: true,
          collidedEnemyId: enemy.id
        };
      }
    }

    return {
      hasCollision: false
    };
  }

  /**
   * 플레이어와 특정 적 간의 충돌 감지
   * @param playerBounds 플레이어 충돌 영역
   * @param enemyBounds 적 충돌 영역
   * @returns 충돌 여부
   */
  static checkPlayerEnemyCollision(
    playerBounds: { x: number; y: number; width: number; height: number },
    enemyBounds: { x: number; y: number; width: number; height: number }
  ): boolean {
    return this.checkRectCollision(playerBounds, enemyBounds);
  }

  /**
   * 점이 사각형 내부에 있는지 확인
   * @param point 점의 좌표
   * @param rect 사각형 영역
   * @returns 내부 여부
   */
  static isPointInRect(
    point: { x: number; y: number },
    rect: { x: number; y: number; width: number; height: number }
  ): boolean {
    return (
      point.x >= rect.x &&
      point.x <= rect.x + rect.width &&
      point.y >= rect.y &&
      point.y <= rect.y + rect.height
    );
  }

  /**
   * 두 원 간의 충돌 감지 (미래 확장용)
   * @param circle1 첫 번째 원
   * @param circle2 두 번째 원
   * @returns 충돌 여부
   */
  static checkCircleCollision(
    circle1: { x: number; y: number; radius: number },
    circle2: { x: number; y: number; radius: number }
  ): boolean {
    const dx = circle1.x - circle2.x;
    const dy = circle1.y - circle2.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance < circle1.radius + circle2.radius;
  }

  /**
   * 사각형과 원 간의 충돌 감지 (미래 확장용)
   * @param rect 사각형
   * @param circle 원
   * @returns 충돌 여부
   */
  static checkRectCircleCollision(
    rect: { x: number; y: number; width: number; height: number },
    circle: { x: number; y: number; radius: number }
  ): boolean {
    // 원의 중심에서 사각형까지의 가장 가까운 점 찾기
    const closestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.width));
    const closestY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.height));

    // 거리 계산
    const dx = circle.x - closestX;
    const dy = circle.y - closestY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    return distance < circle.radius;
  }

  /**
   * 충돌 감지 최적화를 위한 공간 분할 (미래 확장용)
   * @param objects 오브젝트 목록
   * @param cellSize 셀 크기
   * @returns 공간 분할 맵
   */
  static createSpatialHash(
    objects: Array<{ x: number; y: number; width: number; height: number; id: string }>,
    cellSize: number = 100
  ): Map<string, string[]> {
    const spatialMap = new Map<string, string[]>();

    for (const obj of objects) {
      // 오브젝트가 차지하는 모든 셀 계산
      const startX = Math.floor(obj.x / cellSize);
      const endX = Math.floor((obj.x + obj.width) / cellSize);
      const startY = Math.floor(obj.y / cellSize);
      const endY = Math.floor((obj.y + obj.height) / cellSize);

      for (let x = startX; x <= endX; x++) {
        for (let y = startY; y <= endY; y++) {
          const key = `${x},${y}`;
          if (!spatialMap.has(key)) {
            spatialMap.set(key, []);
          }
          spatialMap.get(key)!.push(obj.id);
        }
      }
    }

    return spatialMap;
  }

  /**
   * 충돌 감지 성능 측정 (디버깅용)
   * @param playerBounds 플레이어 충돌 영역
   * @param enemies 적 목록
   * @returns 충돌 결과와 성능 정보
   */
  static checkCollisionWithPerformance(
    playerBounds: { x: number; y: number; width: number; height: number },
    enemies: EnemyState[]
  ): CollisionResult & { performance: { checkCount: number; timeMs: number } } {
    const startTime = performance.now();
    const activeEnemies = enemies.filter(enemy => enemy.isActive);
    let checkCount = 0;

    for (const enemy of activeEnemies) {
      checkCount++;
      const enemyBounds = {
        x: enemy.x,
        y: enemy.y,
        width: enemy.width,
        height: enemy.height
      };

      if (this.checkRectCollision(playerBounds, enemyBounds)) {
        const endTime = performance.now();
        return {
          hasCollision: true,
          collidedEnemyId: enemy.id,
          performance: {
            checkCount,
            timeMs: endTime - startTime
          }
        };
      }
    }

    const endTime = performance.now();
    return {
      hasCollision: false,
      performance: {
        checkCount,
        timeMs: endTime - startTime
      }
    };
  }
}