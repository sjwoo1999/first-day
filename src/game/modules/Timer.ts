/**
 * Timer 모듈 - 게임 시간 관리
 */

export class Timer {
  private startTime: number = 0;
  private elapsedTime: number = 0;
  private isRunning: boolean = false;
  private isPaused: boolean = false;
  private pauseStartTime: number = 0;
  private totalPauseTime: number = 0;

  /**
   * 타이머 시작
   */
  start(): void {
    if (!this.isRunning) {
      this.startTime = Date.now();
      this.isRunning = true;
      this.isPaused = false;
      this.totalPauseTime = 0;
    }
  }

  /**
   * 타이머 정지
   */
  stop(): void {
    if (this.isRunning) {
      this.updateElapsedTime();
      this.isRunning = false;
      this.isPaused = false;
    }
  }

  /**
   * 타이머 일시정지
   */
  pause(): void {
    if (this.isRunning && !this.isPaused) {
      this.pauseStartTime = Date.now();
      this.isPaused = true;
    }
  }

  /**
   * 타이머 재개
   */
  resume(): void {
    if (this.isRunning && this.isPaused) {
      this.totalPauseTime += Date.now() - this.pauseStartTime;
      this.isPaused = false;
    }
  }

  /**
   * 타이머 리셋
   */
  reset(): void {
    this.startTime = 0;
    this.elapsedTime = 0;
    this.isRunning = false;
    this.isPaused = false;
    this.pauseStartTime = 0;
    this.totalPauseTime = 0;
  }

  /**
   * 경과 시간 업데이트
   */
  private updateElapsedTime(): void {
    if (this.isRunning && !this.isPaused) {
      this.elapsedTime = Date.now() - this.startTime - this.totalPauseTime;
    }
  }

  /**
   * 현재 경과 시간 반환 (밀리초)
   * @returns 경과 시간
   */
  getElapsedTime(): number {
    this.updateElapsedTime();
    return this.elapsedTime;
  }

  /**
   * 현재 경과 시간 반환 (초)
   * @returns 경과 시간 (초)
   */
  getElapsedSeconds(): number {
    return Math.floor(this.getElapsedTime() / 1000);
  }

  /**
   * 포맷된 시간 문자열 반환 (MM:SS)
   * @returns 포맷된 시간
   */
  getFormattedTime(): string {
    const totalSeconds = this.getElapsedSeconds();
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }

  /**
   * 상세 포맷된 시간 문자열 반환 (MM:SS.mmm)
   * @returns 상세 포맷된 시간
   */
  getDetailedFormattedTime(): string {
    const elapsed = this.getElapsedTime();
    const totalSeconds = Math.floor(elapsed / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const milliseconds = Math.floor((elapsed % 1000) / 10); // 10ms 단위
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(2, '0')}`;
  }

  /**
   * 타이머 실행 상태 반환
   * @returns 실행 상태
   */
  isTimerRunning(): boolean {
    return this.isRunning;
  }

  /**
   * 타이머 일시정지 상태 반환
   * @returns 일시정지 상태
   */
  isTimerPaused(): boolean {
    return this.isPaused;
  }

  /**
   * 특정 시간 도달 여부 확인
   * @param targetTime 목표 시간 (밀리초)
   * @returns 도달 여부
   */
  hasReachedTime(targetTime: number): boolean {
    return this.getElapsedTime() >= targetTime;
  }

  /**
   * 특정 시간 구간에 있는지 확인
   * @param startTime 시작 시간 (밀리초)
   * @param endTime 종료 시간 (밀리초)
   * @returns 구간 내 여부
   */
  isInTimeRange(startTime: number, endTime: number): boolean {
    const elapsed = this.getElapsedTime();
    return elapsed >= startTime && elapsed <= endTime;
  }

  /**
   * 시간 기반 이벤트 트리거 (예: 30초마다)
   * @param interval 간격 (밀리초)
   * @param callback 콜백 함수
   * @returns 이벤트 ID (정리용)
   */
  onInterval(interval: number, callback: () => void): string {
    const eventId = `interval_${Date.now()}_${Math.random()}`;
    
    const checkInterval = () => {
      if (!this.isRunning) return;
      
      const elapsed = this.getElapsedTime();
      if (elapsed > 0 && elapsed % interval < 100) { // 100ms 오차 허용
        callback();
      }
      
      if (this.isRunning) {
        setTimeout(checkInterval, 100);
      }
    };
    
    checkInterval();
    return eventId;
  }

  /**
   * 타이머 통계 반환
   * @returns 타이머 관련 통계
   */
  getStats(): {
    elapsedTime: number;
    elapsedSeconds: number;
    formattedTime: string;
    isRunning: boolean;
    isPaused: boolean;
    totalPauseTime: number;
  } {
    return {
      elapsedTime: this.getElapsedTime(),
      elapsedSeconds: this.getElapsedSeconds(),
      formattedTime: this.getFormattedTime(),
      isRunning: this.isRunning,
      isPaused: this.isPaused,
      totalPauseTime: this.totalPauseTime
    };
  }

  /**
   * 시간 기반 난이도 계산
   * @param baseValue 기본값
   * @param increaseRate 증가율 (초당)
   * @param maxValue 최대값
   * @returns 계산된 값
   */
  getTimeBasedValue(baseValue: number, increaseRate: number, maxValue?: number): number {
    const elapsedSeconds = this.getElapsedSeconds();
    const calculatedValue = baseValue + (elapsedSeconds * increaseRate);
    
    if (maxValue !== undefined) {
      return Math.min(calculatedValue, maxValue);
    }
    
    return calculatedValue;
  }

  /**
   * 시간 기반 주기적 이벤트 (예: 5초마다 적 생성)
   * @param period 주기 (밀리초)
   * @param callback 콜백 함수
   * @returns 이벤트 ID
   */
  onPeriodic(period: number, callback: () => void): string {
    const eventId = `periodic_${Date.now()}_${Math.random()}`;
    let lastTriggerTime = 0;
    
    const checkPeriodic = () => {
      if (!this.isRunning) return;
      
      const elapsed = this.getElapsedTime();
      if (elapsed - lastTriggerTime >= period) {
        callback();
        lastTriggerTime = elapsed;
      }
      
      if (this.isRunning) {
        setTimeout(checkPeriodic, 50); // 50ms마다 체크
      }
    };
    
    checkPeriodic();
    return eventId;
  }
}