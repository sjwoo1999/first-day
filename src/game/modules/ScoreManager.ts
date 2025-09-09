/**
 * ScoreManager 모듈 - 게임 점수 관리
 */

export class ScoreManager {
  private score: number = 0;
  private multiplier: number = 1;
  private combo: number = 0;
  private maxCombo: number = 0;
  private lastScoreTime: number = 0;
  private comboTimeout: number = 2000; // 2초 내에 점수를 얻어야 콤보 유지

  /**
   * 점수 추가
   * @param amount 추가할 점수
   * @param isCombo 콤보 점수인지 여부
   */
  addScore(amount: number, isCombo: boolean = false): void {
    const currentTime = Date.now();
    
    // 콤보 시스템
    if (isCombo && currentTime - this.lastScoreTime < this.comboTimeout) {
      this.combo++;
      this.multiplier = Math.min(1 + (this.combo * 0.1), 3); // 최대 3배
    } else {
      this.combo = 1;
      this.multiplier = 1;
    }

    // 최대 콤보 업데이트
    this.maxCombo = Math.max(this.maxCombo, this.combo);

    // 점수 계산 및 추가
    const finalScore = Math.floor(amount * this.multiplier);
    this.score += finalScore;
    this.lastScoreTime = currentTime;
  }

  /**
   * 현재 점수 반환
   * @returns 현재 점수
   */
  getScore(): number {
    return this.score;
  }

  /**
   * 점수 초기화
   */
  resetScore(): void {
    this.score = 0;
    this.multiplier = 1;
    this.combo = 0;
    this.lastScoreTime = 0;
  }

  /**
   * 현재 콤보 반환
   * @returns 현재 콤보
   */
  getCombo(): number {
    return this.combo;
  }

  /**
   * 최대 콤보 반환
   * @returns 최대 콤보
   */
  getMaxCombo(): number {
    return this.maxCombo;
  }

  /**
   * 현재 배수 반환
   * @returns 현재 배수
   */
  getMultiplier(): number {
    return this.multiplier;
  }

  /**
   * 콤보 타임아웃 설정
   * @param timeout 새로운 타임아웃 (밀리초)
   */
  setComboTimeout(timeout: number): void {
    this.comboTimeout = timeout;
  }

  /**
   * 콤보 초기화
   */
  resetCombo(): void {
    this.combo = 0;
    this.multiplier = 1;
  }

  /**
   * 점수 통계 반환
   * @returns 점수 관련 통계
   */
  getStats(): {
    score: number;
    combo: number;
    maxCombo: number;
    multiplier: number;
    isComboActive: boolean;
  } {
    const currentTime = Date.now();
    const isComboActive = currentTime - this.lastScoreTime < this.comboTimeout;

    return {
      score: this.score,
      combo: this.combo,
      maxCombo: this.maxCombo,
      multiplier: this.multiplier,
      isComboActive
    };
  }

  /**
   * 점수 포맷팅 (천 단위 구분자)
   * @returns 포맷된 점수 문자열
   */
  getFormattedScore(): string {
    return this.score.toLocaleString();
  }

  /**
   * 특정 점수 달성 여부 확인
   * @param targetScore 목표 점수
   * @returns 달성 여부
   */
  hasReachedScore(targetScore: number): boolean {
    return this.score >= targetScore;
  }

  /**
   * 점수 등급 반환
   * @returns 점수 등급
   */
  getScoreGrade(): 'F' | 'D' | 'C' | 'B' | 'A' | 'S' | 'SS' | 'SSS' {
    if (this.score >= 100000) return 'SSS';
    if (this.score >= 50000) return 'SS';
    if (this.score >= 20000) return 'S';
    if (this.score >= 10000) return 'A';
    if (this.score >= 5000) return 'B';
    if (this.score >= 2000) return 'C';
    if (this.score >= 1000) return 'D';
    return 'F';
  }

  /**
   * 점수 증가 이벤트 발생 (콜백용)
   * @param amount 증가한 점수
   * @param isCombo 콤보 여부
   */
  onScoreAdded(amount: number, isCombo: boolean): void {
    // 외부에서 점수 증가 이벤트를 처리할 수 있도록 확장 가능
    console.log(`Score added: ${amount}, Combo: ${isCombo ? this.combo : 0}`);
  }
}