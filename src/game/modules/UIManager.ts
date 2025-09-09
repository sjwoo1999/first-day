/**
 * UIManager 모듈 - 게임 UI 렌더링 및 관리
 * public/luffy.png와 public/akainu.png 이미지를 포함한 모든 시각적 요소 관리
 */

import { PlayerState, EnemyState, LevelInfo, ImageAssets, GameStats } from '../types';

export class UIManager {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private images: ImageAssets;
  private canvasWidth: number;
  private canvasHeight: number;
  private isMobile: boolean = false;
  private scale: number = 1;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.canvasWidth = canvas.width;
    this.canvasHeight = canvas.height;
    
    this.images = {
      player: null,
      enemy: null,
      background: null
    };

    this.detectMobile();
    this.setupCanvas();
  }

  /**
   * 모바일 디바이스 감지
   */
  private detectMobile(): void {
    this.isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
                   window.innerWidth <= 768;
  }

  /**
   * 캔버스 설정
   */
  private setupCanvas(): void {
    // 고해상도 디스플레이 지원
    const devicePixelRatio = window.devicePixelRatio || 1;
    this.scale = devicePixelRatio;

    // 캔버스 크기 설정
    this.canvas.width = this.canvasWidth * this.scale;
    this.canvas.height = this.canvasHeight * this.scale;
    this.canvas.style.width = `${this.canvasWidth}px`;
    this.canvas.style.height = `${this.canvasHeight}px`;

    // 컨텍스트 스케일링
    this.ctx.scale(this.scale, this.scale);
    
    // 이미지 스무딩 설정
    this.ctx.imageSmoothingEnabled = true;
    this.ctx.imageSmoothingQuality = 'high';
  }

  /**
   * 이미지 로드
   */
  async loadImages(): Promise<void> {
    try {
      const imagePromises = [
        this.loadImage('/luffy.png').then(img => { this.images.player = img; }),
        this.loadImage('/akainu.png').then(img => { this.images.enemy = img; })
      ];

      await Promise.all(imagePromises);
      console.log('All game images loaded successfully');
    } catch (error) {
      console.warn('Some images failed to load, using fallback rendering:', error);
      // 이미지 로드 실패 시에도 게임은 계속 진행
    }
  }

  /**
   * 개별 이미지 로드
   */
  private loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
      img.src = src;
    });
  }

  /**
   * 화면 지우기
   */
  clearScreen(): void {
    this.ctx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);
  }

  /**
   * 배경 렌더링
   */
  renderBackground(): void {
    // 그라데이션 배경
    const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvasHeight);
    gradient.addColorStop(0, '#87CEEB'); // 하늘색
    gradient.addColorStop(1, '#98FB98'); // 연한 녹색

    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, this.canvasWidth, this.canvasHeight);

    // 구름 효과 (선택적)
    this.renderClouds();
  }

  /**
   * 구름 렌더링
   */
  private renderClouds(): void {
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    
    // 간단한 구름 모양
    for (let i = 0; i < 3; i++) {
      const x = (i * this.canvasWidth / 3) + Math.sin(Date.now() / 5000 + i) * 20;
      const y = 50 + i * 30;
      
      this.ctx.beginPath();
      this.ctx.arc(x, y, 20, 0, Math.PI * 2);
      this.ctx.arc(x + 25, y, 25, 0, Math.PI * 2);
      this.ctx.arc(x + 50, y, 20, 0, Math.PI * 2);
      this.ctx.fill();
    }
  }

  /**
   * 플레이어 렌더링
   */
  renderPlayer(player: PlayerState): void {
    if (!this.images.player) {
      // 이미지가 로드되지 않은 경우 대체 렌더링
      this.renderPlayerFallback(player);
      return;
    }

    // 플레이어 이미지 렌더링
    this.ctx.drawImage(
      this.images.player,
      player.x,
      player.y,
      player.width,
      player.height
    );

    // HP에 따른 시각적 효과
    if (player.hp < player.maxHp) {
      this.renderPlayerHealthEffect(player);
    }
  }

  /**
   * 플레이어 대체 렌더링 (이미지 로드 실패 시)
   */
  private renderPlayerFallback(player: PlayerState): void {
    // 루피 색상 (빨간색)
    this.ctx.fillStyle = '#FF0000';
    this.ctx.fillRect(player.x, player.y, player.width, player.height);
    
    // 간단한 얼굴
    this.ctx.fillStyle = '#FFFFFF';
    this.ctx.fillRect(player.x + 10, player.y + 10, 8, 8); // 왼쪽 눈
    this.ctx.fillRect(player.x + 32, player.y + 10, 8, 8); // 오른쪽 눈
    
    // 입
    this.ctx.fillStyle = '#000000';
    this.ctx.fillRect(player.x + 20, player.y + 30, 10, 4);
  }

  /**
   * 플레이어 생명 효과 렌더링
   */
  private renderPlayerHealthEffect(player: PlayerState): void {
    const healthRatio = player.hp / player.maxHp;
    
    if (healthRatio < 0.3) {
      // 위험 상태 - 빨간 깜빡임
      const alpha = Math.sin(Date.now() / 200) * 0.3 + 0.3;
      this.ctx.fillStyle = `rgba(255, 0, 0, ${alpha})`;
      this.ctx.fillRect(player.x - 2, player.y - 2, player.width + 4, player.height + 4);
    }
  }

  /**
   * 적들 렌더링
   */
  renderEnemies(enemies: EnemyState[]): void {
    // 활성 적들만 필터링하여 성능 최적화
    const activeEnemies = enemies.filter(enemy => enemy.isActive);
    
    if (activeEnemies.length === 0) return;

    // 이미지가 로드된 경우 배치 렌더링
    if (this.images.enemy) {
      activeEnemies.forEach(enemy => {
        this.ctx.drawImage(
          this.images.enemy!,
          enemy.x,
          enemy.y,
          enemy.width,
          enemy.height
        );
      });
    } else {
      // 대체 렌더링
      activeEnemies.forEach(enemy => {
        this.renderEnemyFallback(enemy);
      });
    }

    // 낙하 효과는 선택적으로만 렌더링 (성능 최적화)
    if (activeEnemies.length <= 10) {
      activeEnemies.forEach(enemy => {
        this.renderEnemyFallEffect(enemy);
      });
    }
  }

  /**
   * 적 대체 렌더링 (이미지 로드 실패 시)
   */
  private renderEnemyFallback(enemy: EnemyState): void {
    // 아카이누 색상 (파란색)
    this.ctx.fillStyle = '#0000FF';
    this.ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
    
    // 간단한 얼굴
    this.ctx.fillStyle = '#FFFFFF';
    this.ctx.fillRect(enemy.x + 8, enemy.y + 8, 6, 6); // 왼쪽 눈
    this.ctx.fillRect(enemy.x + 26, enemy.y + 8, 6, 6); // 오른쪽 눈
    
    // 입
    this.ctx.fillStyle = '#000000';
    this.ctx.fillRect(enemy.x + 16, enemy.y + 24, 8, 3);
  }

  /**
   * 적 낙하 효과 렌더링
   */
  private renderEnemyFallEffect(enemy: EnemyState): void {
    // 낙하 궤적
    this.ctx.strokeStyle = 'rgba(0, 0, 255, 0.3)';
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.moveTo(enemy.x + enemy.width / 2, 0);
    this.ctx.lineTo(enemy.x + enemy.width / 2, enemy.y);
    this.ctx.stroke();
  }

  /**
   * 충돌 이펙트 렌더링
   */
  renderCollisionEffect(x: number, y: number): void {
    // 폭발 효과
    const particles = 8;
    for (let i = 0; i < particles; i++) {
      const angle = (i / particles) * Math.PI * 2;
      const distance = 20 + Math.random() * 20;
      const particleX = x + Math.cos(angle) * distance;
      const particleY = y + Math.sin(angle) * distance;
      
      this.ctx.fillStyle = `rgba(255, 255, 0, ${0.8 - i * 0.1})`;
      this.ctx.fillRect(particleX, particleY, 4, 4);
    }
  }

  /**
   * 게임 통계 UI 렌더링
   */
  renderGameStats(stats: GameStats): void {
    // 반투명 배경
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    this.ctx.fillRect(10, 10, 200, 100);

    // 텍스트 스타일
    this.ctx.fillStyle = '#FFFFFF';
    this.ctx.font = '16px Arial';
    this.ctx.textAlign = 'left';

    // 점수
    this.ctx.fillText(`점수: ${stats.score.toLocaleString()}`, 20, 30);
    
    // 시간
    const minutes = Math.floor(stats.time / 60000);
    const seconds = Math.floor((stats.time % 60000) / 1000);
    this.ctx.fillText(`시간: ${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`, 20, 50);
    
    // 레벨
    this.ctx.fillText(`레벨: ${stats.level.currentLevel}`, 20, 70);
    
    // HP
    this.ctx.fillText(`HP: ${'❤️'.repeat(stats.hp)}`, 20, 90);
  }

  /**
   * 시작 화면 렌더링
   */
  renderStartScreen(): void {
    this.clearScreen();
    this.renderBackground();

    // 제목
    this.ctx.fillStyle = '#FFFFFF';
    this.ctx.font = 'bold 32px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('루피와 아카이누 피하기', this.canvasWidth / 2, this.canvasHeight / 2 - 50);

    // 설명
    this.ctx.font = '18px Arial';
    this.ctx.fillText('아카이누를 피해 최대한 오래 살아남으세요!', this.canvasWidth / 2, this.canvasHeight / 2);

    // 조작법
    this.ctx.font = '14px Arial';
    this.ctx.fillText('방향키 또는 WASD로 이동', this.canvasWidth / 2, this.canvasHeight / 2 + 30);
    this.ctx.fillText('스페이스바로 게임 시작', this.canvasWidth / 2, this.canvasHeight / 2 + 50);
  }

  /**
   * 게임 오버 화면 렌더링
   */
  renderGameOverScreen(finalScore: number, elapsedTime: number, levelInfo: LevelInfo): void {
    this.clearScreen();
    this.renderBackground();

    // 게임 오버 텍스트
    this.ctx.fillStyle = '#FF0000';
    this.ctx.font = 'bold 36px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('게임 오버!', this.canvasWidth / 2, this.canvasHeight / 2 - 80);

    // 최종 점수
    this.ctx.fillStyle = '#FFFFFF';
    this.ctx.font = '24px Arial';
    this.ctx.fillText(`최종 점수: ${finalScore.toLocaleString()}`, this.canvasWidth / 2, this.canvasHeight / 2 - 40);

    // 생존 시간
    const minutes = Math.floor(elapsedTime / 60000);
    const seconds = Math.floor((elapsedTime % 60000) / 1000);
    this.ctx.fillText(`생존 시간: ${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`, this.canvasWidth / 2, this.canvasHeight / 2 - 10);

    // 달성 레벨
    this.ctx.fillText(`달성 레벨: ${levelInfo.currentLevel}`, this.canvasWidth / 2, this.canvasHeight / 2 + 20);

    // 재시작 안내
    this.ctx.font = '16px Arial';
    this.ctx.fillText('스페이스바를 눌러 재시작', this.canvasWidth / 2, this.canvasHeight / 2 + 60);
  }

  /**
   * 일시정지 화면 렌더링
   */
  renderPauseScreen(): void {
    // 반투명 오버레이
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    this.ctx.fillRect(0, 0, this.canvasWidth, this.canvasHeight);

    // 일시정지 텍스트
    this.ctx.fillStyle = '#FFFFFF';
    this.ctx.font = 'bold 32px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('일시정지', this.canvasWidth / 2, this.canvasHeight / 2);

    // 재개 안내
    this.ctx.font = '16px Arial';
    this.ctx.fillText('스페이스바를 눌러 재개', this.canvasWidth / 2, this.canvasHeight / 2 + 40);
  }

  /**
   * 캔버스 크기 업데이트
   */
  updateCanvasSize(width: number, height: number): void {
    this.canvasWidth = width;
    this.canvasHeight = height;
    this.setupCanvas();
  }

  /**
   * 모바일 여부 반환
   */
  getIsMobile(): boolean {
    return this.isMobile;
  }

  /**
   * 이미지 로드 상태 반환
   */
  getImageLoadStatus(): { player: boolean; enemy: boolean; background: boolean } {
    return {
      player: this.images.player !== null,
      enemy: this.images.enemy !== null,
      background: this.images.background !== null
    };
  }

  /**
   * 디버그 정보 렌더링
   */
  renderDebugInfo(info: Record<string, unknown>): void {
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    this.ctx.fillRect(10, this.canvasHeight - 100, 300, 90);

    this.ctx.fillStyle = '#FFFFFF';
    this.ctx.font = '12px monospace';
    this.ctx.textAlign = 'left';

    let y = this.canvasHeight - 85;
    Object.entries(info).forEach(([key, value]) => {
      this.ctx.fillText(`${key}: ${value}`, 20, y);
      y += 15;
    });
  }
}