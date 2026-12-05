export type MissionId = string;

export type Destination = {
  id: string;
  name: string;
};

export type ClueId = string;

export type Expression = {
  en: string;
  ko: string;
  usage: string;
};

export type VocabularyItem = {
  word: string;
  meaning: string;
};

export type QuizChoice = {
  id: string;
  text: string;
};

/** [질문의 한글 뜻, 정답 첫 글자 또는 힌트 문장, 정답] */
export type HotspotHints = [string, string, string];

type HotspotBase = {
  id: string;
  label: string;
  /** 배경 이미지 기준 가로 위치. 0~100 */
  x: number;
  /** 배경 이미지 기준 세로 위치. 0~100 */
  y: number;
};

export type ReadHotspot = HotspotBase & {
  type: "read";
  text: string;
  question: string;
  choices: QuizChoice[];
  /** 정답 선택지의 id */
  answer: string;
  clueId: ClueId;
  clueValue: string;
  hints: HotspotHints;
};

export type ListenHotspot = HotspotBase & {
  type: "listen";
  text: string;
  question: string;
  choices: QuizChoice[];
  /** 정답 선택지의 id */
  answer: string;
  clueId: ClueId;
  clueValue: string;
  hints: HotspotHints;
};

export type LockHotspot = HotspotBase & {
  type: "lock";
  prompt: string;
  /** 세 자리 코드 */
  answer: string;
  /** 코드를 만들 단서 id. 배열 순서가 코드 자릿수 순서 */
  requires: ClueId[];
};

/** 단서는 아니지만 영어 표현을 배우는 안내문 (간판, 시계 등) */
export type InfoHotspot = HotspotBase & {
  type: "info";
  /** 공지 문구 (영어) */
  text: string;
};

export type Hotspot = ReadHotspot | ListenHotspot | LockHotspot | InfoHotspot;

/** 단서를 모두 모은 뒤 서로 비교해 결론을 내리는 단계 */
export type SceneDeduction = {
  title: string;
  /** 비교할 두 단서 */
  left: { label: string; text: string };
  right: { label: string; text: string };
  question: string;
  choices: QuizChoice[];
  /** 정답 선택지의 id */
  answer: string;
  /** 정답 뒤에 보여줄 결론 (영어) */
  conclusion: string;
  conclusionKo: string;
};

/** 포인트 앤 클릭 탐색용 사물 (STEP 1~2: 클릭 → 임시 미션 팝업) */
export type SceneInteractable = HotspotBase & {
  /** 퍼센트 너비·높이 (배경 대비 클릭 영역) */
  w: number;
  h: number;
  stubTitle: string;
  stubMessage: string;
  clueSlotId: ClueId;
  /** 가로 넘김 패널 id (`scene.panels`) */
  panelId?: string;
  /** 연결할 `scene.hotspots` id (read/listen/lock) */
  hotspotId?: string;
  /** info: 짧은 안내만, dialogue: 서랍 해제 후 심사관 대화 진입 */
  action?: "info" | "dialogue";
};

export type ScenePanel = {
  id: string;
  label: string;
  image: string;
};

/** day1 탐험: `composite`(합성 1장면) 또는 `panels`(가로 패널). 미지정 시 panels 유지 */
export type ExploreMode = "composite" | "panels";

export type SceneCompositeObject = {
  id: string;
  label?: string;
  kind: "interactive" | "decor";
  /** 없으면 배경 위의 투명한 클릭 영역 */
  image?: string;
  leftPercent: number;
  topPercent: number;
  widthPercent: number;
  /** 이미지가 없는 클릭 영역의 높이 */
  heightPercent?: number;
  /** interactive일 때 연결할 `scene.hotspots` id */
  hotspotId?: string;
};

export type SceneComposite = {
  backgroundImage: string;
  objects: SceneCompositeObject[];
  deduction?: SceneDeduction;
};

export type Scene = {
  backgroundImage: string;
  exploreMode?: ExploreMode;
  /** exploreMode가 `composite`일 때 합성 탐색 레이아웃 */
  composite?: SceneComposite;
  /** 옆으로 넘기는 탐색 구역 */
  panels?: ScenePanel[];
  /** 있으면 탐색 화면은 사물 클릭 + 스텁 모달 모드 */
  interactables?: SceneInteractable[];
  hotspots: Hotspot[];
};

export type DialogueSlotId = string;

export type DialogueSlot = {
  id: DialogueSlotId;
  label: string;
  /** true면 대화 아래 체크 표시줄에 보이지 않습니다 */
  hidden?: boolean;
};

export type DialogueFace = "default" | "confused" | "great" | "surprised";

/** 대화 상대. 없으면 공항의 James를 씁니다. */
export type DialogueSpeaker = {
  id: string;
  name: string;
  /** 음성 목소리 이름 (ttsClient의 TtsCharacter) */
  voice: string;
  /** 표정별 이미지. default는 꼭 필요하고 나머지는 없으면 default를 씁니다 */
  images: Partial<Record<DialogueFace, string>> & { default: string };
  /** bust: 상반신을 크게(기본), full: 전신을 오른쪽에 세워서 */
  layout?: "bust" | "full";
};

export type ChoiceQuality = "good" | "awkward" | "wrong";

export type DialogueChoice = {
  id: string;
  text: string;
  slot: DialogueSlotId;
  quality: ChoiceQuality;
  naturalVersion: string;
};

export type DialogueTurn = {
  id: string;
  /** 이 턴의 상대 (`dialogue.speakers`의 id). 없으면 첫 번째 상대 */
  speaker?: string;
  /** 이 턴의 배경. 없으면 `dialogue.background` */
  background?: string;
  npcText: string;
  /** 정답을 골랐을 때 NPC의 대답 */
  reply?: string;
  hint?: string;
  choices: DialogueChoice[];
};

export type Dialogue = {
  npcName: string;
  goal: string;
  speakers?: DialogueSpeaker[];
  background?: string;
  /** 마지막 질문을 마친 뒤 나오는 도장 글자 (기본 APPROVED) */
  stampText?: string;
  /** 도장이 나올 때 NPC가 하는 말 (기본: 입국 심사 마무리 인사) */
  finishLine?: string;
  slots: DialogueSlot[];
  turns: DialogueTurn[];
};

export type ExitSceneObject = {
  id: string;
  kind: "door" | "sign" | "keypad";
  image: string;
  leftPercent: number;
  topPercent: number;
  widthPercent: number;
  number?: number;
  label?: string;
};

export type ExitSceneCopy = {
  idle: string;
  lockedDoor: string;
  wrongKeypad: string;
  success: string;
  hintStatus: string;
  alreadyOpen?: string;
  keypadTitle?: string;
};

export type ExitRoom = {
  id: string;
  label: string;
  /** 배경 대비 위치·크기 (%) */
  left: number;
  top: number;
  width: number;
  height: number;
  /** 눌렀을 때 보여 줄 안내 */
  message: string;
  correct?: boolean;
};

export type ExitCelebration = {
  kicker?: string;
  title: string;
  stampLabel: string;
  stampValue: string;
  /** 영어 한 줄 (선택) */
  line?: string;
  welcome: string;
};

/** 계단을 오른 뒤 만나는 방 앞 화면. 문을 누르면 열리며 도착합니다. */
export type ExitLanding = {
  image: string;
  /** 문 위치·크기 (%) */
  door: { left: number; top: number; width: number; height: number };
  label?: string;
  /** 화면 아래에 보여 줄 안내 */
  idle: string;
  opening: string;
};

export type ExitScene = {
  /** rooms: 안내를 듣고 알맞은 방(구역)을 눌러 도착하는 방식. 없으면 문 + 키패드 */
  mode?: "rooms";
  rooms?: ExitRoom[];
  /** rooms 방식에서 도착한 뒤 보여 줄 배경 */
  arrivalBackground?: string;
  /** 있으면 알맞은 곳(계단)을 누른 뒤 이 화면에서 문을 열어 도착합니다 */
  landing?: ExitLanding;
  celebration?: ExitCelebration;
  backgroundImage: string;
  announcement: {
    title: string;
    text: string;
    speechLang?: string;
  };
  keypadChoices: number[];
  correctDoor: number;
  objects: ExitSceneObject[];
  copy: ExitSceneCopy;
};

export type MissionExit = {
  requiredClueIds: ClueId[];
  requiredLockId: string;
  requireDialogue: boolean;
  message: string;
  scene?: ExitScene;
};

export type MissionResultCopy = {
  headline: string;
  stampTop: string;
  stampBottom: string;
};

/** 학습 화면 위쪽 안내판 문구. 없으면 공항(SEOUL → AUCKLAND, ARRIVALS) 모양 */
export type MissionLearnBoard = {
  /** 안내판 큰 제목 (영문 대문자) */
  title: string;
  /** 경로 막대 왼쪽·오른쪽 끝 글자 */
  from: string;
  to: string;
  /** plane: 비행기(공항), house: 열쇠 제목 + 집 아이콘 */
  style?: "plane" | "house";
};

export type Mission = {
  result?: MissionResultCopy;
  learnBoard?: MissionLearnBoard;
  id: MissionId;
  title: string;
  country: Destination;
  place: Destination;
  intro: string;
  expressions: Expression[];
  vocabulary: VocabularyItem[];
  scene: Scene;
  dialogue: Dialogue;
  exit: MissionExit;
};
