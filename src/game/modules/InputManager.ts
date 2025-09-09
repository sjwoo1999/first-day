/**
 * InputManager 모듈 - 사용자 입력 처리
 * 키보드, 터치 입력을 감지하고 표준화된 액션으로 변환
 */

import { Direction, MobileControls } from '../types';

export class InputManager {
  private currentDirection: Direction = 'none';
  private isSpacePressed: boolean = false;
  private isEnterPressed: boolean = false;
  private mobileControls: MobileControls;
  private canvas: HTMLCanvasElement;
  private isMobile: boolean = false;
  private touchStartX: number = 0;
  private touchStartY: number = 0;
  private touchThreshold: number = 50; // 터치 이동 최소 거리

  // 키보드 이벤트 핸들러들
  private keyDownHandler: (event: KeyboardEvent) => void;
  private keyUpHandler: (event: KeyboardEvent) => void;
  private touchStartHandler: (event: TouchEvent) => void;
  private touchMoveHandler: (event: TouchEvent) => void;
  private touchEndHandler: (event: TouchEvent) => void;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.mobileControls = {
      leftButton: null,
      rightButton: null,
      isLeftPressed: false,
      isRightPressed: false
    };

    // 이벤트 핸들러 바인딩
    this.keyDownHandler = this.handleKeyDown.bind(this);
    this.keyUpHandler = this.handleKeyUp.bind(this);
    this.touchStartHandler = this.handleTouchStart.bind(this);
    this.touchMoveHandler = this.handleTouchMove.bind(this);
    this.touchEndHandler = this.handleTouchEnd.bind(this);

    this.setupListeners();
    this.detectMobile();
  }

  /**
   * 이벤트 리스너 설정
   */
  private setupListeners(): void {
    // 키보드 이벤트
    document.addEventListener('keydown', this.keyDownHandler);
    document.addEventListener('keyup', this.keyUpHandler);

    // 터치 이벤트
    this.canvas.addEventListener('touchstart', this.touchStartHandler, { passive: false });
    this.canvas.addEventListener('touchmove', this.touchMoveHandler, { passive: false });
    this.canvas.addEventListener('touchend', this.touchEndHandler, { passive: false });

    // 마우스 이벤트 (데스크탑에서 터치 대체)
    this.canvas.addEventListener('mousedown', this.handleMouseDown.bind(this));
    this.canvas.addEventListener('mouseup', this.handleMouseUp.bind(this));
  }

  /**
   * 모바일 디바이스 감지
   */
  private detectMobile(): void {
    this.isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
                   window.innerWidth <= 768;
  }

  /**
   * 키보드 다운 이벤트 처리
   */
  private handleKeyDown(event: KeyboardEvent): void {
    switch (event.code) {
      case 'ArrowLeft':
      case 'KeyA':
        this.currentDirection = 'left';
        event.preventDefault();
        break;
      case 'ArrowRight':
      case 'KeyD':
        this.currentDirection = 'right';
        event.preventDefault();
        break;
      case 'Space':
        this.isSpacePressed = true;
        event.preventDefault();
        break;
      case 'Enter':
        this.isEnterPressed = true;
        event.preventDefault();
        break;
    }
  }

  /**
   * 키보드 업 이벤트 처리
   */
  private handleKeyUp(event: KeyboardEvent): void {
    switch (event.code) {
      case 'ArrowLeft':
      case 'KeyA':
        if (this.currentDirection === 'left') {
          this.currentDirection = 'none';
        }
        break;
      case 'ArrowRight':
      case 'KeyD':
        if (this.currentDirection === 'right') {
          this.currentDirection = 'none';
        }
        break;
      case 'Space':
        this.isSpacePressed = false;
        break;
      case 'Enter':
        this.isEnterPressed = false;
        break;
    }
  }

  /**
   * 터치 시작 이벤트 처리
   */
  private handleTouchStart(event: TouchEvent): void {
    if (event.touches.length > 0) {
      const touch = event.touches[0];
      this.touchStartX = touch.clientX;
      this.touchStartY = touch.clientY;
      event.preventDefault();
    }
  }

  /**
   * 터치 이동 이벤트 처리
   */
  private handleTouchMove(event: TouchEvent): void {
    if (event.touches.length > 0) {
      const touch = event.touches[0];
      const deltaX = touch.clientX - this.touchStartX;
      const deltaY = touch.clientY - this.touchStartY;

      // 수평 이동이 수직 이동보다 클 때만 처리
      if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > this.touchThreshold) {
        this.currentDirection = deltaX > 0 ? 'right' : 'left';
      }
      event.preventDefault();
    }
  }

  /**
   * 터치 종료 이벤트 처리
   */
  private handleTouchEnd(event: TouchEvent): void {
    this.currentDirection = 'none';
    this.isSpacePressed = true; // 터치로 게임 시작/일시정지
    event.preventDefault();
  }

  /**
   * 마우스 다운 이벤트 처리 (데스크탑)
   */
  private handleMouseDown(event: MouseEvent): void {
    this.isSpacePressed = true;
  }

  /**
   * 마우스 업 이벤트 처리 (데스크탑)
   */
  private handleMouseUp(event: MouseEvent): void {
    this.isSpacePressed = false;
  }

  /**
   * 현재 입력 방향 반환
   * @returns 현재 방향
   */
  getDirection(): Direction {
    // 모바일 컨트롤 버튼 상태도 고려
    if (this.mobileControls.isLeftPressed) {
      return 'left';
    }
    if (this.mobileControls.isRightPressed) {
      return 'right';
    }
    return this.currentDirection;
  }

  /**
   * 스페이스바/터치 입력 상태 반환
   * @returns 스페이스바/터치 입력 여부
   */
  isSpaceOrTouchPressed(): boolean {
    const pressed = this.isSpacePressed;
    if (pressed) {
      this.isSpacePressed = false; // 한 번만 감지되도록 리셋
    }
    return pressed;
  }

  /**
   * 엔터키 입력 상태 반환
   * @returns 엔터키 입력 여부
   */
  getIsEnterPressed(): boolean {
    return this.isEnterPressed;
  }

  /**
   * 모바일 컨트롤 버튼 생성 및 렌더링
   */
  renderMobileControls(): void {
    if (!this.isMobile) return;

    // 기존 컨트롤 제거
    this.removeMobileControls();

    // 컨트롤 컨테이너 생성
    const controlsContainer = document.createElement('div');
    controlsContainer.id = 'mobile-controls';
    controlsContainer.style.cssText = `
      position: fixed;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      gap: 20px;
      z-index: 1000;
      pointer-events: auto;
    `;

    // 왼쪽 버튼
    const leftButton = document.createElement('button');
    leftButton.innerHTML = '←';
    leftButton.style.cssText = `
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: rgba(0, 0, 0, 0.7);
      color: white;
      border: 2px solid white;
      font-size: 24px;
      font-weight: bold;
      cursor: pointer;
      user-select: none;
      touch-action: manipulation;
    `;

    // 오른쪽 버튼
    const rightButton = document.createElement('button');
    rightButton.innerHTML = '→';
    rightButton.style.cssText = leftButton.style.cssText;

    // 이벤트 리스너 추가
    leftButton.addEventListener('touchstart', (e) => {
      e.preventDefault();
      this.mobileControls.isLeftPressed = true;
      leftButton.style.background = 'rgba(255, 255, 255, 0.3)';
    });

    leftButton.addEventListener('touchend', (e) => {
      e.preventDefault();
      this.mobileControls.isLeftPressed = false;
      leftButton.style.background = 'rgba(0, 0, 0, 0.7)';
    });

    rightButton.addEventListener('touchstart', (e) => {
      e.preventDefault();
      this.mobileControls.isRightPressed = true;
      rightButton.style.background = 'rgba(255, 255, 255, 0.3)';
    });

    rightButton.addEventListener('touchend', (e) => {
      e.preventDefault();
      this.mobileControls.isRightPressed = false;
      rightButton.style.background = 'rgba(0, 0, 0, 0.7)';
    });

    // 마우스 이벤트도 추가 (데스크탑에서 테스트용)
    leftButton.addEventListener('mousedown', () => {
      this.mobileControls.isLeftPressed = true;
      leftButton.style.background = 'rgba(255, 255, 255, 0.3)';
    });

    leftButton.addEventListener('mouseup', () => {
      this.mobileControls.isLeftPressed = false;
      leftButton.style.background = 'rgba(0, 0, 0, 0.7)';
    });

    rightButton.addEventListener('mousedown', () => {
      this.mobileControls.isRightPressed = true;
      rightButton.style.background = 'rgba(255, 255, 255, 0.3)';
    });

    rightButton.addEventListener('mouseup', () => {
      this.mobileControls.isRightPressed = false;
      rightButton.style.background = 'rgba(0, 0, 0, 0.7)';
    });

    // DOM에 추가
    controlsContainer.appendChild(leftButton);
    controlsContainer.appendChild(rightButton);
    document.body.appendChild(controlsContainer);

    // 참조 저장
    this.mobileControls.leftButton = leftButton;
    this.mobileControls.rightButton = rightButton;
  }

  /**
   * 모바일 컨트롤 제거
   */
  removeMobileControls(): void {
    const existingControls = document.getElementById('mobile-controls');
    if (existingControls) {
      existingControls.remove();
    }
    this.mobileControls.leftButton = null;
    this.mobileControls.rightButton = null;
  }

  /**
   * 입력 상태 초기화
   */
  reset(): void {
    this.currentDirection = 'none';
    this.isSpacePressed = false;
    this.isEnterPressed = false;
    this.mobileControls.isLeftPressed = false;
    this.mobileControls.isRightPressed = false;
  }

  /**
   * 이벤트 리스너 정리
   */
  destroy(): void {
    document.removeEventListener('keydown', this.keyDownHandler);
    document.removeEventListener('keyup', this.keyUpHandler);
    this.canvas.removeEventListener('touchstart', this.touchStartHandler);
    this.canvas.removeEventListener('touchmove', this.touchMoveHandler);
    this.canvas.removeEventListener('touchend', this.touchEndHandler);
    this.removeMobileControls();
  }

  /**
   * 모바일 여부 반환
   * @returns 모바일 디바이스 여부
   */
  getIsMobile(): boolean {
    return this.isMobile;
  }

  /**
   * 터치 임계값 설정
   * @param threshold 새로운 임계값
   */
  setTouchThreshold(threshold: number): void {
    this.touchThreshold = threshold;
  }
}