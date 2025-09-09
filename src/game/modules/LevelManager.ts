/**
 * LevelManager 모듈 - 레벨 시스템 관리
 * 생존 시간에 따른 레벨 계산 및 관리
 */

import { LevelInfo } from '../types';

export class LevelManager {
  private levelThresholds: number[] = [
    0,      // 레벨 1: 0-30초
    30000,  // 레벨 2: 30-60초
    60000,  // 레벨 3: 60-90초
    90000,  // 레벨 4: 90-120초
    120000, // 레벨 5: 120-150초
    150000, // 레벨 6: 150-180초
    180000, // 레벨 7: 180-210초
    210000, // 레벨 8: 210-240초
    240000, // 레벨 9: 240-270초
    270000  // 레벨 10: 270초 이상
  ];

  private maxLevel: number = 10;

  /**
   * 경과 시간에 따른 레벨 정보 계산
   * @param elapsedTime 경과 시간 (밀리초)
   * @returns 레벨 정보
   */
  getLevelInfo(elapsedTime: number): LevelInfo {
    const currentLevel = this.getCurrentLevel(elapsedTime);
    const nextLevel = Math.min(currentLevel + 1, this.maxLevel);
    
    // 현재 레벨의 시작 시간
    const currentLevelStartTime = this.levelThresholds[currentLevel - 1] || 0;
    
    // 다음 레벨까지의 시간
    const timeToNext = this.levelThresholds[currentLevel] - currentLevelStartTime;
    
    // 현재 레벨에서의 진행률 (0-1)
    const progressToNext = timeToNext > 0 
      ? Math.min((elapsedTime - currentLevelStartTime) / timeToNext, 1)
      : 1;

    return {
      currentLevel,
      nextLevel,
      progressToNext,
      timeToNext: Math.max(0, this.levelThresholds[currentLevel] - elapsedTime)
    };
  }

  /**
   * 현재 레벨 계산
   * @param elapsedTime 경과 시간 (밀리초)
   * @returns 현재 레벨
   */
  getCurrentLevel(elapsedTime: number): number {
    for (let i = this.levelThresholds.length - 1; i >= 0; i--) {
      if (elapsedTime >= this.levelThresholds[i]) {
        return i + 1;
      }
    }
    return 1;
  }

  /**
   * 레벨별 난이도 배수 반환
   * @param level 레벨
   * @returns 난이도 배수
   */
  getDifficultyMultiplier(level: number): number {
    // 레벨이 올라갈수록 난이도 증가 (최대 3배)
    return Math.min(1 + (level - 1) * 0.2, 3);
  }

  /**
   * 레벨별 적 속도 배수 반환
   * @param level 레벨
   * @returns 속도 배수
   */
  getSpeedMultiplier(level: number): number {
    // 레벨이 올라갈수록 속도 증가 (최대 2.5배)
    return Math.min(1 + (level - 1) * 0.15, 2.5);
  }

  /**
   * 레벨별 적 생성 빈도 배수 반환
   * @param level 레벨
   * @returns 생성 빈도 배수 (낮을수록 더 자주 생성)
   */
  getSpawnRateMultiplier(level: number): number {
    // 레벨이 올라갈수록 생성 빈도 증가 (최소 0.3배)
    return Math.max(1 - (level - 1) * 0.07, 0.3);
  }

  /**
   * 레벨별 점수 배수 반환
   * @param level 레벨
   * @returns 점수 배수
   */
  getScoreMultiplier(level: number): number {
    // 레벨이 올라갈수록 점수 증가 (최대 2배)
    return Math.min(1 + (level - 1) * 0.1, 2);
  }

  /**
   * 레벨별 특별 보너스 반환
   * @param level 레벨
   * @returns 보너스 정보
   */
  getLevelBonus(level: number): {
    scoreBonus: number;
    hpBonus: number;
    specialEffect?: string;
  } {
    const baseBonus = {
      scoreBonus: level * 100,
      hpBonus: 0,
      specialEffect: undefined as string | undefined
    };

    // 특정 레벨에서 특별 보너스
    switch (level) {
      case 3:
        baseBonus.specialEffect = '속도 증가';
        break;
      case 5:
        baseBonus.specialEffect = '생명 회복';
        baseBonus.hpBonus = 1;
        break;
      case 7:
        baseBonus.specialEffect = '점수 2배';
        baseBonus.scoreBonus *= 2;
        break;
      case 10:
        baseBonus.specialEffect = '최고 레벨 달성!';
        baseBonus.scoreBonus *= 5;
        baseBonus.hpBonus = 2;
        break;
    }

    return baseBonus;
  }

  /**
   * 레벨 달성 조건 확인
   * @param elapsedTime 경과 시간
   * @param targetLevel 목표 레벨
   * @returns 달성 여부
   */
  hasReachedLevel(elapsedTime: number, targetLevel: number): boolean {
    return this.getCurrentLevel(elapsedTime) >= targetLevel;
  }

  /**
   * 다음 레벨까지 남은 시간 반환
   * @param elapsedTime 경과 시간
   * @returns 남은 시간 (밀리초)
   */
  getTimeToNextLevel(elapsedTime: number): number {
    const currentLevel = this.getCurrentLevel(elapsedTime);
    if (currentLevel >= this.maxLevel) {
      return 0; // 최대 레벨 도달
    }
    
    const nextLevelTime = this.levelThresholds[currentLevel];
    return Math.max(0, nextLevelTime - elapsedTime);
  }

  /**
   * 레벨별 색상 반환 (UI용)
   * @param level 레벨
   * @returns 색상 코드
   */
  getLevelColor(level: number): string {
    const colors = [
      '#4CAF50', // 레벨 1: 초록
      '#8BC34A', // 레벨 2: 연두
      '#FFEB3B', // 레벨 3: 노랑
      '#FF9800', // 레벨 4: 주황
      '#FF5722', // 레벨 5: 빨강
      '#E91E63', // 레벨 6: 분홍
      '#9C27B0', // 레벨 7: 보라
      '#673AB7', // 레벨 8: 진보라
      '#3F51B5', // 레벨 9: 파랑
      '#FFD700'  // 레벨 10: 금색
    ];
    
    return colors[Math.min(level - 1, colors.length - 1)];
  }

  /**
   * 레벨별 이름 반환
   * @param level 레벨
   * @returns 레벨 이름
   */
  getLevelName(level: number): string {
    const names = [
      '초보자',      // 레벨 1
      '견습생',      // 레벨 2
      '도전자',      // 레벨 3
      '전사',        // 레벨 4
      '고수',        // 레벨 5
      '달인',        // 레벨 6
      '마스터',      // 레벨 7
      '그랜드마스터', // 레벨 8
      '전설',        // 레벨 9
      '신'           // 레벨 10
    ];
    
    return names[Math.min(level - 1, names.length - 1)];
  }

  /**
   * 레벨 통계 반환
   * @param elapsedTime 경과 시간
   * @returns 레벨 관련 통계
   */
  getLevelStats(elapsedTime: number): {
    currentLevel: number;
    levelName: string;
    levelColor: string;
    progressToNext: number;
    timeToNext: number;
    difficultyMultiplier: number;
    speedMultiplier: number;
    spawnRateMultiplier: number;
    scoreMultiplier: number;
    bonus: {
      scoreBonus: number;
      hpBonus: number;
      specialEffect?: string;
    };
  } {
    const levelInfo = this.getLevelInfo(elapsedTime);
    const currentLevel = levelInfo.currentLevel;
    
    return {
      currentLevel,
      levelName: this.getLevelName(currentLevel),
      levelColor: this.getLevelColor(currentLevel),
      progressToNext: levelInfo.progressToNext,
      timeToNext: levelInfo.timeToNext,
      difficultyMultiplier: this.getDifficultyMultiplier(currentLevel),
      speedMultiplier: this.getSpeedMultiplier(currentLevel),
      spawnRateMultiplier: this.getSpawnRateMultiplier(currentLevel),
      scoreMultiplier: this.getScoreMultiplier(currentLevel),
      bonus: this.getLevelBonus(currentLevel)
    };
  }

  /**
   * 레벨 임계값 설정
   * @param thresholds 새로운 임계값 배열
   */
  setLevelThresholds(thresholds: number[]): void {
    this.levelThresholds = [...thresholds];
    this.maxLevel = thresholds.length;
  }

  /**
   * 최대 레벨 설정
   * @param maxLevel 최대 레벨
   */
  setMaxLevel(maxLevel: number): void {
    this.maxLevel = maxLevel;
  }
}