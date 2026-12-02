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

export type Hotspot = ReadHotspot | ListenHotspot | LockHotspot;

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
  image: string;
  leftPercent: number;
  topPercent: number;
  widthPercent: number;
  /** interactive일 때 연결할 `scene.hotspots` id */
  hotspotId?: string;
};

export type SceneComposite = {
  backgroundImage: string;
  objects: SceneCompositeObject[];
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

export type DialogueSlotId = "purpose" | "duration" | "lodging" | "declare";

export type DialogueSlot = {
  id: DialogueSlotId;
  label: string;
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
  npcText: string;
  /** 정답을 골랐을 때 NPC의 대답 */
  reply?: string;
  hint?: string;
  choices: DialogueChoice[];
};

export type Dialogue = {
  npcName: string;
  goal: string;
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

export type ExitScene = {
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

export type Mission = {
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
