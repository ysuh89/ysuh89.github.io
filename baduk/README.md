# 바둑 (KataGo 브라우저 AI)

정적 웹앱이라 GitHub Pages에 폴더째 올리면 바로 동작해요. 예: `ysuh89.github.io/baduk/`

## 배포
1. 이 폴더를 `ysuh89.github.io` 저장소의 `baduk/` 에 복사해서 push
2. 온라인 대국을 쓰려면 `js/config.js` 의 `SUPABASE_URL`, `SUPABASE_ANON_KEY` 입력
   - 테이블 없이 Realtime(Presence/Broadcast)만 써요. 벽바둑에서 쓰는 프로젝트 그대로 써도 됨
   - Supabase 대시보드 Realtime 설정에서 "Private channels only"가 꺼져 있어야 해요(기본값)

## 구조
| 파일 | 역할 |
|---|---|
| `js/go.js` | 규칙(따냄·패·자충수), 한국식 계가, 사석 추정 |
| `js/features.js` | KataGo v7 입력 특징(22채널+19개, 축 탐색 포함). 실제 KataGo C++와 1,900개 국면에서 비트 단위 일치 확인 |
| `js/worker.js` | onnxruntime-web으로 신경망 실행, 모델 캐시, MCTS |
| `js/app.js` | 화면·컴퓨터 대국·연습 기능·계가·온라인 |
| `js/online.js` | Supabase 자동 매칭·착수 동기화 |
| `js/config.js` | Supabase 키, 모델 URL, 강도 설정 |

## AI
- 모델: KataGo `kata1-b28c512nbt-s12043015936` ONNX 변환본 ([kaya-go/kaya](https://huggingface.co/kaya-go/kaya), MIT)
- WebGPU 되면 fp16(147MB), 아니면 uint8(75MB)을 Hugging Face에서 받아 브라우저 Cache에 저장
- 규칙 입력: 집 계산 + 세키 집 불인정 + 단순 패, 덤 6.5
- 탐색: MCTS를 시간 기준으로 실행 (GPU는 국면 8개씩 배치 평가, 모델이 배치를 지원 안 하면 자동으로 1개씩)
- 트리 재사용 + 폰더링: 내 차례 동안에도 AI가 계속 읽고, 내가 둔 수의 가지를 이어서 씀. 추천수·승률도 이 결과로 실시간 갱신
- 강도: 보통(정책 확률로 샘플링) / 강함(1.5초, CPU 2.5초) / 최강(5초, CPU 9초) — `js/config.js` 의 `LEVELS`

## 라이선스 표기
KataGo © David J. Wu (lightvector), MIT. 메뉴 하단에 표기되어 있어요.
