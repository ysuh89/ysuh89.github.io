// ===== 설정 =====
// 온라인 대국용 Supabase (벽바둑·수들에서 쓰는 프로젝트를 그대로 써도 돼요. 테이블 필요 없음, Realtime만 사용)
export const SUPABASE_URL = 'https://jftjdzrhuxvqbxsnuxky.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_nvYsR8i-ONL2Mhdk9sbF-w_iziMiSvd';

export const KOMI = 6.5;

// KataGo b28 ONNX (kaya-go/kaya, MIT). 위에서부터 차례로 시도
const HF = 'https://huggingface.co/kaya-go/kaya/resolve/main/kata1-b28c512nbt-s12043015936-d5616446734/kata1-b28c512nbt-s12043015936-d5616446734';
export const MODEL_CANDIDATES = [
  { label: 'GPU(WebGPU, 147MB)', ep: 'webgpu', url: HF + '.fp16.onnx', bytes: 146963282 },
  { label: 'CPU(WASM, 75MB)', ep: 'wasm', url: HF + '.uint8.onnx', bytes: 75176896 },
];

// 컴퓨터 강도: visits=1 이면 직관(신경망 1회), 그 이상이면 수읽기(MCTS)
export const LEVELS = {
  practice: { label: '보통', visits: 1, temperature: 1.0 },
  strong: { label: '강함', visits: 1, temperature: 0 },
  max: { label: '최강', visits: 16, temperature: 0 },
};
