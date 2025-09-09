/**
 * Player 모듈 - 루피 캐릭터 관리
 * public/luffy.png 이미지를 사용하여 렌더링
 */

import { PlayerState, Direction } from '../types';

export class Player {
  private state: PlayerState;
  private canvasWidth: number;
  private canvasHeight: number;

  constructor(canvasWidth: number, canvasHeight: number, initialHP: number = 3) {
    this.canvasWidth = canvasWidth;
    this.canvasHeight = canvasHeight;
    
    // 플레이어 초기 상태 설정
    this.state = {
      x: canvasWidth / 2 - 25, // 중앙에서 시작 (플레이어 크기 고려)
      y: canvasHeight - 80, // 화면 하단에서 약간 위
      width: 50,
      height: 50,
      hp: initialHP,
      maxHp: initialHP,
      speed: 5,
      isAlive: true
    };
  }

  /**
   * 플레이어를 지정된 방향으로 이동
   * @param direction 이동 방향
   */
  move(direction: Direction): void {
    if (!this.state.isAlive) return;

    switch (direction) {
      case 'left':
        this.state.x = Math.max(0, this.state.x - this.state.speed);
        break;
      case 'right':
        this.state.x = Math.min(
          this.canvasWidth - this.state.width, 
          this.state.x + this.state.speed
        );
        break;
      case 'none':
        // 이동하지 않음
        break;
    }
  }

  /**
   * 플레이어가 데미지를 받음
   * @param amount 데미지 양
   */
  takeDamage(amount: number): void {
    if (!this.state.isAlive) return;

    this.state.hp = Math.max(0, this.state.hp - amount);
    
    if (this.state.hp <= 0) {
      this.state.isAlive = false;
    }
  }

  /**
   * 플레이어가 살아있는지 확인
   * @returns 생존 여부
   */
  isAlive(): boolean {
    return this.state.isAlive;
  }

  /**
   * 플레이어의 현재 위치 반환
   * @returns 위치 정보
   */
  getPosition(): { x: number; y: number } {
    return { x: this.state.x, y: this.state.y };
  }

  /**
   * 플레이어의 현재 HP 반환
   * @returns 현재 HP
   */
  getHP(): number {
    return this.state.hp;
  }

  /**
   * 플레이어의 최대 HP 반환
   * @returns 최대 HP
   */
  getMaxHP(): number {
    return this.state.maxHp;
  }

  /**
   * 플레이어의 충돌 감지 영역 반환
   * @returns 충돌 영역 정보
   */
  getBounds(): { x: number; y: number; width: number; height: number } {
    return {
      x: this.state.x,
      y: this.state.y,
      width: this.state.width,
      height: this.state.height
    };
  }

  /**
   * 플레이어의 전체 상태 반환
   * @returns 플레이어 상태
   */
  getState(): PlayerState {
    return { ...this.state };
  }

  /**
   * 플레이어 속도 설정
   * @param speed 새로운 속도
   */
  setSpeed(speed: number): void {
    this.state.speed = speed;
  }

  /**
   * 플레이어 위치 설정
   * @param x X 좌표
   * @param y Y 좌표
   */
  setPosition(x: number, y: number): void {
    this.state.x = Math.max(0, Math.min(this.canvasWidth - this.state.width, x));
    this.state.y = Math.max(0, Math.min(this.canvasHeight - this.state.height, y));
  }

  /**
   * 플레이어 HP 회복
   * @param amount 회복량
   */
  heal(amount: number): void {
    this.state.hp = Math.min(this.state.maxHp, this.state.hp + amount);
  }

  /**
   * 플레이어 상태 초기화
   */
  reset(): void {
    this.state.x = this.canvasWidth / 2 - 25;
    this.state.y = this.canvasHeight - 80;
    this.state.hp = this.state.maxHp;
    this.state.isAlive = true;
  }

  /**
   * 캔버스 크기 업데이트
   * @param width 새로운 캔버스 너비
   * @param height 새로운 캔버스 높이
   */
  updateCanvasSize(width: number, height: number): void {
    this.canvasWidth = width;
    this.canvasHeight = height;
    
    // 플레이어 위치를 새로운 캔버스 크기에 맞게 조정
    this.state.x = Math.min(this.state.x, width - this.state.width);
    this.state.y = Math.min(this.state.y, height - this.state.height);
  }
}