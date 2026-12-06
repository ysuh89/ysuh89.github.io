export const COLORS = ['red', 'yellow', 'blue', 'black'] as const;
export type Color = (typeof COLORS)[number];
export type CardColor = Color | 'multi' | 'none'; // multi: 아무 색으로 지불, 모든 색 건설 트리거 발동
export type Energy = Record<Color, number>;
export type Tier = 0 | 1 | 2 | 3;
export type DeckTier = 1 | 2 | 3;
export type TriggerOn = 'pick' | 'build' | 'file';

// 트리거 보상. pick·file·research·buildFreeL1은 "행동"이라 새 이벤트를 만들어 연쇄가 일어남
export type Reward =
  | { kind: 'draw'; n: number } // 디스펜서에서 랜덤으로 최대 n개
  | { kind: 'pick'; n: number } // 에너지 줄에서 최대 n번 집기
  | { kind: 'vp'; n: number } // VP 토큰
  | { kind: 'file' } // 무료 보관
  | { kind: 'research' } // 무료 연구
  | { kind: 'buildFreeL1' }; // 레벨 I 기즈모 무료 건설

export type UpgradeSpecial =
  | 'discountLevel2' // 레벨 II 건설 시 1 덜 냄
  | 'discountFromArchive' // 보관함에서 건설 시 1 덜 냄
  | 'discountFromResearch' // 연구에서 바로 건설 시 1 덜 냄
  | 'noResearch' // 이후 연구 불가
  | 'noFile' // 이후 보관 불가
  | 'scoreEnergy' // 게임 종료 시 남은 에너지만큼 점수
  | 'scoreTokens'; // 게임 종료 시 VP 토큰 수만큼 점수

export type ConverterMode =
  | 'toAny' // from 색 1개 → 아무 색 1개
  | 'toAny2' // from 색 최대 2개 → 각각 아무 색 1개
  | 'double'; // from 색 1개 → 같은 색 2개

export type Effect =
  | { kind: 'upgrade'; energy?: number; archive?: number; research?: number; special?: UpgradeSpecial }
  | { kind: 'converter'; from: Color[] | 'any'; mode: ConverterMode }
  | {
      kind: 'trigger';
      on: TriggerOn;
      colors?: Color[]; // 이 색을 집거나 지을 때 (build 트리거는 multi도 일치)
      fromArchive?: boolean; // 보관함에서 지을 때
      level?: 2; // 레벨 II를 지을 때
      reward: Reward;
    };

export interface Card {
  id: number;
  tier: Tier;
  color: CardColor;
  cost: number;
  vp: number;
  effect: Effect;
}

export interface GameEvent {
  on: TriggerOn;
  color?: CardColor;
  fromArchive?: boolean;
  level?: Tier;
}

export interface PlayerState {
  id: number;
  energy: Energy;
  gizmos: number[]; // 지은 기즈모 (시작 카드 포함)
  archive: number[];
  vpTokens: number;
  triggered: number[]; // 이번 턴에 발동 조건이 충족된 기즈모
  used: number[]; // 이번 턴에 이미 발동한 기즈모 (턴당 1회)
}

export type Phase =
  | 'main'
  | 'research'
  | 'triggers'
  | 'rewardPick'
  | 'rewardFile'
  | 'rewardResearch'
  | 'rewardBuildFree'
  | 'gameover';

export interface GameState {
  seed: number;
  turn: number;
  players: PlayerState[];
  current: number;
  row: Color[];
  dispenser: Energy;
  decks: Record<DeckTier, number[]>;
  display: Record<DeckTier, number[]>;
  phase: Phase;
  researchCards: number[];
  researchTier?: DeckTier;
  pendingPicks: number;
  endTriggered: boolean;
  log: string[];
}

export interface Payment {
  energy: Energy; // 실제로 소모하는 에너지 (변환기 재료 포함)
  converters: { id: number; uses: number }[]; // 사용한 변환기와 사용 횟수
}

export type Action =
  | { type: 'file'; cardId: number }
  | { type: 'pick'; index: number }
  | { type: 'build'; cardId: number; payment: Payment }
  | { type: 'research'; tier: DeckTier }
  | { type: 'researchFile'; cardId: number }
  | { type: 'researchBuild'; cardId: number; payment: Payment }
  | { type: 'researchPass' }
  | { type: 'activate'; gizmoId: number }
  | { type: 'rewardPick'; index: number }
  | { type: 'rewardFile'; cardId: number }
  | { type: 'rewardResearch'; tier: DeckTier }
  | { type: 'rewardBuildFree'; cardId: number }
  | { type: 'skipReward' }
  | { type: 'endTurn' };
