# 루피 게임 아키텍처

## 게임 아키텍처 다이어그램

```mermaid
graph TD
    A[GameEngine] --> B[InputHandler]
    A --> C[Character]
    A --> D[ScoreManager]
    A --> E[Timer]
    A --> F[UIManager]
    A --> G[LevelManager]
    
    B --> C
    C --> F
    D --> F
    E --> F
    E --> G
    G --> F
    
    H[GamePage React Component] --> A
    I[Canvas Element] --> F
    J[User Input] --> B
```

## 모듈별 역할

### GameEngine (게임 엔진)
- **역할**: 게임의 전반적인 흐름을 관리하고, 다른 모듈들을 조율
- **책임**: 게임 초기화, 게임 루프 실행, 게임 종료 처리
- **주요 메서드**: 
  - `initGame()`: 게임 초기화
  - `startGame()`: 게임 시작
  - `endGame()`: 게임 종료
  - `gameLoop()`: 메인 게임 루프

### Character (캐릭터)
- **역할**: 루피 캐릭터의 상태 및 동작을 정의
- **책임**: 캐릭터 위치 관리, 이동 로직 처리, 충돌 검사
- **주요 메서드**:
  - `moveCharacter(direction)`: 캐릭터 이동
  - `updatePosition(position)`: 위치 업데이트
  - `isColliding()`: 충돌 검사

### InputHandler (입력 처리)
- **역할**: 사용자 입력(키보드, 터치)을 감지하고 처리
- **책임**: 입력 이벤트 리스너 등록, 입력 타입에 따른 캐릭터 이동 요청
- **주요 메서드**:
  - `handleKeyboardInput()`: 키보드 입력 처리
  - `handleTouchInput()`: 터치 입력 처리

### ScoreManager (점수 관리)
- **역할**: 게임 점수를 관리하고 업데이트
- **책임**: 점수 증가, 현재 점수 반환, 점수 배수 관리
- **주요 메서드**:
  - `increaseScore(amount)`: 점수 증가
  - `getScore()`: 현재 점수 반환
  - `resetScore()`: 점수 리셋

### Timer (타이머)
- **역할**: 게임 진행 시간을 측정하고 관리
- **책임**: 타이머 시작/정지, 경과 시간 계산, 게임 종료 시간 확인
- **주요 메서드**:
  - `startTimer()`: 타이머 시작
  - `stopTimer()`: 타이머 정지
  - `getElapsedTime()`: 경과 시간 반환
  - `isTimeUp()`: 게임 종료 시간 확인

### UIManager (UI 관리)
- **역할**: 게임 화면 요소를 렌더링하고 업데이트
- **책임**: 캐릭터, 점수, 시간, 레벨 안내 메시지 등 UI 요소 업데이트
- **주요 메서드**:
  - `renderCharacter()`: 캐릭터 렌더링
  - `updateScoreDisplay()`: 점수 표시 업데이트
  - `updateTimeDisplay()`: 시간 표시 업데이트
  - `showLevelInfo()`: 레벨 정보 표시

### LevelManager (레벨 관리)
- **역할**: 게임 종료 시간에 따라 레벨을 결정하고 정보를 제공
- **책임**: 경과 시간에 따른 레벨 계산, 다음 레벨 정보 반환
- **주요 메서드**:
  - `getCurrentLevel(elapsedTime)`: 현재 레벨 계산
  - `getNextLevel(elapsedTime)`: 다음 레벨 정보 반환
  - `getLevelScoreMultiplier()`: 레벨별 점수 배수

## 데이터 흐름

1. **사용자 입력** → InputHandler → GameEngine → Character
2. **게임 상태 업데이트** → Timer, ScoreManager, LevelManager → GameEngine
3. **렌더링** → GameEngine → UIManager → Canvas
4. **충돌 검사** → Character → GameEngine → ScoreManager

## 게임 루프

```mermaid
sequenceDiagram
    participant GE as GameEngine
    participant T as Timer
    participant C as Character
    participant SM as ScoreManager
    participant LM as LevelManager
    participant UI as UIManager
    
    GE->>T: getElapsedTime()
    T-->>GE: elapsedTime
    GE->>LM: getNextLevel(elapsedTime)
    LM-->>GE: levelInfo
    GE->>C: updatePosition()
    GE->>SM: updateScore()
    GE->>UI: renderGame()
    UI-->>GE: rendered
```

## 기술 스택

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS
- **Game Engine**: Custom Canvas-based engine
- **Input Handling**: Native DOM events (keyboard, touch, mouse)
- **Architecture**: Modular design with clear separation of concerns

## 성능 최적화

- **RequestAnimationFrame**: 부드러운 60fps 게임 루프
- **Canvas Rendering**: 하드웨어 가속 2D 렌더링
- **Event Delegation**: 효율적인 이벤트 처리
- **Responsive Design**: 모바일과 데스크탑 최적화