'use client';

import { useEffect, useRef, useState } from 'react';
import { LuffyGame } from '../game';

export default function GamePage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<LuffyGame | null>(null);
  const [isGameInitialized, setIsGameInitialized] = useState(false);
  const [gameError, setGameError] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [gameStats, setGameStats] = useState({
    score: 0,
    time: '00:00',
    level: 1,
    progress: 0,
    hp: 3
  });

  useEffect(() => {
    // 모바일 디바이스 감지
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    const initializeGame = async () => {
      try {
        if (!canvasRef.current) return;

        // 화면 크기에 따른 게임 영역 설정
        const gameArea = isMobile 
          ? { width: Math.min(400, window.innerWidth - 32), height: 300 }
          : { width: 800, height: 600 };

        // 게임 초기화
        const game = new LuffyGame();
        await game.initGame('game-canvas', {
          canvasWidth: gameArea.width,
          canvasHeight: gameArea.height,
          playerSpeed: isMobile ? 3 : 5,
          enemySpeed: isMobile ? 1.5 : 2,
          enemySpawnRate: isMobile ? 1200 : 1000,
          initialHP: 3,
          gameDuration: 60000 // 60초
        });
        
        gameRef.current = game;
        setIsGameInitialized(true);
        setGameError(null);
        
        // 게임 통계 업데이트를 위한 인터벌 설정
        const statsInterval = setInterval(() => {
          if (gameRef.current) {
            const stats = gameRef.current.getStats();
            setGameStats({
              score: stats.score,
              time: formatTime(stats.time),
              level: stats.level.currentLevel,
              progress: stats.level.progressToNext * 100,
              hp: stats.hp
            });
          }
        }, 100); // 100ms마다 업데이트
        
        // 컴포넌트 언마운트 시 정리
        return () => {
          clearInterval(statsInterval);
          if (gameRef.current) {
            gameRef.current.destroy();
            gameRef.current = null;
          }
        };
      } catch (error) {
        console.error('Game initialization failed:', error);
        setGameError(error instanceof Error ? error.message : '게임 초기화에 실패했습니다.');
      }
    };

    initializeGame();
  }, [isMobile]);

  const handleStartGame = () => {
    if (gameRef.current && isGameInitialized) {
      gameRef.current.startGame();
    }
  };

  const handlePauseGame = () => {
    if (gameRef.current && isGameInitialized) {
      gameRef.current.togglePause();
    }
  };

  const handleResetGame = () => {
    if (gameRef.current && isGameInitialized) {
      gameRef.current.resetGame();
    }
  };

  // 시간 포맷팅 함수
  const formatTime = (milliseconds: number): string => {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  if (gameError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
        <div className="text-center p-8 bg-white rounded-lg shadow-lg max-w-md w-full">
          <h1 className="text-2xl font-bold text-red-600 mb-4">게임 로드 실패</h1>
          <p className="text-gray-700 mb-4 text-sm">{gameError}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
          >
            새로고침
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-bg flex flex-col items-center justify-center p-2 sm:p-4">
      {/* 게임 제목 */}
      <div className="text-center mb-4 sm:mb-6">
        <h1 className="text-2xl sm:text-4xl font-bold text-white mb-2">루피와 아카이누 피하기</h1>
        <p className="text-blue-100 text-sm sm:text-base px-4">
          루피를 조작하여 떨어지는 아카이누를 피해 최대한 오래 살아남으세요!
        </p>
      </div>

      {/* 게임 컨테이너 */}
      <div className="bg-white rounded-lg shadow-2xl p-3 sm:p-6 max-w-4xl w-full mx-2">
        {/* 게임 정보 패널 */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4 mb-4">
          <div className="bg-gray-100 rounded-lg p-2 sm:p-4 text-center">
            <div className="text-xs sm:text-sm text-gray-600 mb-1">점수</div>
            <div id="score-display" className="text-lg sm:text-2xl font-bold text-green-600">
              {gameStats.score.toLocaleString()}
            </div>
          </div>
          <div className="bg-gray-100 rounded-lg p-2 sm:p-4 text-center">
            <div className="text-xs sm:text-sm text-gray-600 mb-1">시간</div>
            <div id="time-display" className="text-lg sm:text-2xl font-bold text-blue-600">
              {gameStats.time}
            </div>
          </div>
          <div className="bg-gray-100 rounded-lg p-2 sm:p-4 text-center">
            <div className="text-xs sm:text-sm text-gray-600 mb-1">레벨</div>
            <div id="level-display" className="text-sm sm:text-lg font-bold text-purple-600">
              Lv.{gameStats.level}
            </div>
          </div>
          <div className="bg-gray-100 rounded-lg p-2 sm:p-4 text-center">
            <div className="text-xs sm:text-sm text-gray-600 mb-1">생명</div>
            <div id="hp-display" className="text-lg sm:text-2xl font-bold text-red-600">
              {'❤️'.repeat(gameStats.hp)}
            </div>
          </div>
        </div>

        {/* 레벨 진행률 바 */}
        <div className="mb-4">
          <div className="bg-gray-200 rounded-full h-2 sm:h-3">
            <div
              id="level-progress"
              className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 sm:h-3 rounded-full transition-all duration-300"
              style={{ width: `${gameStats.progress}%` }}
            ></div>
          </div>
        </div>

        {/* 게임 캔버스 */}
        <div className="flex justify-center mb-4">
          <canvas
            ref={canvasRef}
            id="game-canvas"
            className="border-2 border-gray-300 rounded-lg shadow-lg"
            style={{ 
              maxWidth: isMobile ? '400px' : '800px', 
              height: 'auto',
              width: isMobile ? '100%' : '800px'
            }}
          />
        </div>

        {/* 컨트롤 버튼 */}
        <div className="flex justify-center gap-2 sm:gap-4 mb-4">
          <button
            onClick={handleStartGame}
            disabled={!isGameInitialized}
            className="px-4 sm:px-6 py-2 sm:py-3 bg-green-500 text-white rounded-lg font-semibold hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors text-sm sm:text-base game-button touch-feedback"
          >
            게임 시작
          </button>
          <button
            onClick={handlePauseGame}
            disabled={!isGameInitialized}
            className="px-4 sm:px-6 py-2 sm:py-3 bg-yellow-500 text-white rounded-lg font-semibold hover:bg-yellow-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors text-sm sm:text-base game-button touch-feedback"
          >
            일시정지
          </button>
          <button
            onClick={handleResetGame}
            disabled={!isGameInitialized}
            className="px-4 sm:px-6 py-2 sm:py-3 bg-red-500 text-white rounded-lg font-semibold hover:bg-red-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors text-sm sm:text-base game-button touch-feedback"
          >
            리셋
          </button>
        </div>

        {/* 게임 조작법 안내 */}
        <div className="bg-blue-50 rounded-lg p-3 sm:p-4 mb-4">
          <h3 className="font-semibold text-blue-800 mb-2 text-sm sm:text-base">조작법</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-xs sm:text-sm text-blue-700">
            <div>
              <strong>데스크탑:</strong>
              <ul className="list-disc list-inside mt-1 space-y-1">
                <li>방향키 또는 WASD로 이동</li>
                <li>스페이스바로 게임 시작/일시정지</li>
              </ul>
            </div>
            <div>
              <strong>모바일:</strong>
              <ul className="list-disc list-inside mt-1 space-y-1">
                <li>화면을 스와이프하여 이동</li>
                <li>화면을 터치하여 게임 시작</li>
                <li>화면 하단의 버튼으로 조작</li>
              </ul>
            </div>
          </div>
        </div>

        {/* 게임 규칙 */}
        <div className="bg-yellow-50 rounded-lg p-3 sm:p-4">
          <h3 className="font-semibold text-yellow-800 mb-2 text-sm sm:text-base">게임 규칙</h3>
          <ul className="text-xs sm:text-sm text-yellow-700 list-disc list-inside space-y-1">
            <li>빨간 루피를 조작하여 파란 아카이누를 피하세요</li>
            <li>아카이누와 충돌하면 생명이 감소합니다</li>
            <li>시간이 지날수록 레벨이 올라가고 속도가 빨라집니다</li>
            <li>60초 동안 최대한 높은 점수를 획득하세요</li>
            <li>아카이누를 피하면 점수가 증가합니다</li>
          </ul>
        </div>
      </div>

      {/* 로딩 상태 */}
      {!isGameInitialized && !gameError && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 sm:p-8 text-center max-w-sm w-full">
            <div className="animate-spin rounded-full h-8 sm:h-12 w-8 sm:w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-gray-700 text-sm sm:text-base">게임을 로딩 중입니다...</p>
          </div>
        </div>
      )}
    </div>
  );
}