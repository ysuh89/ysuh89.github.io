# 기즈모

보드게임 기즈모(Gizmos)를 웹으로 옮긴 개인 프로젝트. AI(그리디) 상대 대전.

- `src/` TypeScript 원본: `types.ts` 타입, `cards.ts` 카드 112장, `engine.ts` 규칙 엔진, `ai.ts` AI, `app.ts` 화면, `sim.ts` AI 대전 시뮬레이션
- `js/app.js` 배포용 번들

빌드: `npx esbuild src/app.ts --bundle --format=esm --target=es2020 --outfile=js/app.js`
시뮬레이션: `npx tsx src/sim.ts 200`

카드 데이터는 BGA 구현(github.com/Fletcheese/gizmos)의 카드 정보를 참고했음.
