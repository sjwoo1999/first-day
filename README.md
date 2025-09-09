# 루피 게임 (Luffy Game)

원피스의 루피 캐릭터를 조작하여 아카이누를 피하는 웹 기반 게임입니다.

## 🎮 게임 소개

이 게임은 루피 캐릭터를 조작하여 아카이누를 피하고, 최대한 오래 살아남아 높은 점수를 획득하는 것이 목표입니다. 시간이 지날수록 레벨이 올라가고 게임이 더욱 도전적으로 변합니다.

## ✨ 주요 기능

- **캐릭터 조작**: 키보드(방향키, WASD) 또는 터치/스와이프로 루피 조작
- **점수 시스템**: 이동 시 점수 획득, 아카이누와 충돌 시 점수 감소
- **레벨 시스템**: 시간에 따른 레벨 상승 및 난이도 증가
- **반응형 디자인**: 데스크탑과 모바일 환경 모두 지원
- **실시간 UI**: 점수, 시간, 레벨 정보 실시간 표시

## 🎯 게임 규칙

1. **목표**: 60초 동안 최대한 높은 점수를 획득하세요
2. **조작**: 루피를 조작하여 아카이누를 피하세요
3. **점수**: 
   - 이동 시마다 +1점
   - 아카이누와 충돌 시 -10점
   - 레벨이 올라갈수록 점수 배수 증가
4. **레벨**: 시간이 지날수록 자동으로 레벨이 상승하고 속도가 빨라집니다

## 🕹️ 조작법

### 데스크탑
- **방향키** 또는 **WASD**: 캐릭터 이동
- **스페이스바**: 게임 시작/일시정지/재시작

### 모바일
- **스와이프**: 캐릭터 이동 (상하좌우)
- **터치**: 게임 시작/재시작

## 🚀 시작하기

### 필요 조건
- Node.js 18.0 이상
- npm 또는 yarn

### 설치 및 실행

1. **저장소 클론**
   ```bash
   git clone <repository-url>
   cd first-day
   ```

2. **의존성 설치**
   ```bash
   npm install
   ```

3. **개발 서버 실행**
   ```bash
   npm run dev
   ```

4. **브라우저에서 확인**
   ```
   http://localhost:3000
   ```

### 빌드 및 배포

```bash
# 프로덕션 빌드
npm run build

# 프로덕션 서버 실행
npm start
```

## 🏗️ 프로젝트 구조

```
src/
├── app/                    # Next.js App Router
│   ├── page.tsx           # 메인 게임 페이지
│   ├── layout.tsx         # 루트 레이아웃
│   └── globals.css        # 전역 스타일
├── game/                  # 게임 엔진
│   ├── modules/           # 게임 모듈들
│   │   ├── GameEngine.ts  # 게임 엔진
│   │   ├── Character.ts   # 캐릭터 모듈
│   │   ├── InputHandler.ts # 입력 처리
│   │   ├── ScoreManager.ts # 점수 관리
│   │   ├── Timer.ts       # 타이머
│   │   ├── UIManager.ts   # UI 관리
│   │   └── LevelManager.ts # 레벨 관리
│   ├── types/             # 타입 정의
│   │   └── index.ts
│   └── index.ts           # 게임 모듈 진입점
└── public/                # 정적 파일
    ├── luffy.png          # 루피 캐릭터 이미지
    └── akainu.png         # 아카이누 캐릭터 이미지
```

## 🎨 기술 스택

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS
- **Game Engine**: Custom Canvas-based engine
- **Input Handling**: Native DOM events
- **Architecture**: Modular design with SOLID principles

## 🏛️ 아키텍처

게임은 모듈화된 아키텍처로 설계되었습니다:

- **GameEngine**: 게임의 전반적인 흐름 관리
- **Character**: 캐릭터 상태 및 동작
- **InputHandler**: 사용자 입력 처리
- **ScoreManager**: 점수 시스템
- **Timer**: 게임 시간 관리
- **UIManager**: 화면 렌더링
- **LevelManager**: 레벨 시스템

자세한 아키텍처 정보는 [GAME_ARCHITECTURE.md](./GAME_ARCHITECTURE.md)를 참조하세요.

## 🎮 게임 플레이

1. **게임 시작**: "게임 시작" 버튼을 클릭하거나 스페이스바를 누르세요
2. **캐릭터 조작**: 루피를 조작하여 아카이누를 피하세요
3. **점수 획득**: 이동할 때마다 점수가 증가합니다
4. **레벨 상승**: 시간이 지날수록 레벨이 올라가고 속도가 빨라집니다
5. **게임 종료**: 60초 후 게임이 종료되고 최종 점수가 표시됩니다

## 🔧 개발 정보

### 코드 스타일
- TypeScript strict mode 사용
- ESLint 규칙 준수
- 모듈화된 아키텍처
- SOLID 원칙 적용

### 성능 최적화
- RequestAnimationFrame을 사용한 60fps 게임 루프
- Canvas 하드웨어 가속 렌더링
- 효율적인 이벤트 처리
- 반응형 디자인으로 다양한 디바이스 지원

## 📱 브라우저 지원

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 🤝 기여하기

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 라이선스

이 프로젝트는 MIT 라이선스 하에 배포됩니다. 자세한 내용은 `LICENSE` 파일을 참조하세요.

## 🎉 즐거운 게임 되세요!

루피와 함께 모험을 떠나보세요! 🏴‍☠️