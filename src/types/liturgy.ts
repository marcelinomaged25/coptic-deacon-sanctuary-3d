export type ServiceType = 'vespers' | 'matins';

export type DeaconProp =
  | 'cross'
  | 'gospel-cross'
  | 'censer'
  | 'incense-box'
  | 'censer-and-box'
  | 'candle'
  | 'none';

export type PriestProp =
  | 'cross'
  | 'censer'
  | 'censer-and-gospel'
  | 'triple-candle-cross'
  | 'gospel'
  | 'none';

export type CameraPresetId =
  | 'overview'
  | 'top'
  | 'deacon'
  | 'congregation'
  | 'altar';

export type MovementPattern =
  | 'static'
  | 'altar-circuit-opposite' // 3 circuits CCW: Deacon opposite Priest across altar, then bows at Royal Door
  | 'altar-circuit-gospel'   // 1 circuit CCW: Deacon directly in front of Priest walking backwards, then Right side of door with Cross while Priest holds Gospel
  | 'priest-cross-incense'   // Priest: 1st altar loop -> Incense Cross before Royal Door -> 2nd altar loop -> hands Censer to Deacon
  | 'post-gospel-dismissal'  // Deacon brings Gospel inside Sanctuary -> another deacon takes it -> all deacons come out and prostrate before Sanctuary
  | 'nave-incense'           // Priest & Deacon exit sanctuary toward Chorus/Nave
  | 'efnoti-four-directions' // Priest blesses 4 directions at Royal Door while Deacon waits INSIDE Sanctuary with Censer + Box then hands them to Priest
  | 'enter-sanctuary';       // Deacon enters via Side Door (South/North) while Priest enters Royal Door

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface LiturgyStep {
  id: string;
  order: number;
  titleAr: string;
  titleEn: string;
  phaseBadge: string;
  /** Exact location label in Arabic */
  deaconLocationAr: string;
  priestLocationAr: string;
  deaconProp: DeaconProp;
  priestProp: PriestProp;
  showCandleDeacons?: boolean;
  curtainOpen: boolean;
  deaconBowing?: boolean;
  priestIncensing?: boolean;
  movementPattern: MovementPattern;
  /** Default static/start positions in Sanctuary world coordinates (East = -Z, West = +Z, South/قبلي = +X, North/بحري = -X) */
  deaconPos: Vec3;
  deaconLookAt: Vec3;
  priestPos: Vec3;
  priestLookAt: Vec3;
  /** Recommended camera preset for this step */
  cameraPreset: CameraPresetId;
  /** Deacon's response in Arabic */
  deaconResponseAr: string;
  /** Coptic pronunciation in Arabic letters */
  deaconResponseCoptic?: string;
  /** Child-friendly explanation ("ليه بنعمل كده؟") */
  kidsExplanationAr: string;
  /** Detailed liturgical movement instructions for the deacon */
  movementGuideAr: string;
  /** Teacher / Khadem note based on Bishop Mettaous & Coptic rite */
  teacherNoteAr: string;
  /** 4-part structure from "شماس هيكل شاطر - 1" */
  partLabelAr: string;
  /** Practical "Smart Deacon" tip extracted from the video */
  smartDeaconTipAr: string;
  /** Recommended duration in seconds when playing the Full Auto Scenario */
  durationSec: number;
  /** Optional difference between Vespers (عشية) and Matins (باكر) */
  vespersOverride?: Partial<
    Pick<
      LiturgyStep,
      | 'titleAr'
      | 'deaconProp'
      | 'deaconLocationAr'
      | 'deaconResponseAr'
      | 'deaconResponseCoptic'
      | 'kidsExplanationAr'
      | 'movementGuideAr'
      | 'teacherNoteAr'
      | 'curtainOpen'
    >
  >;
  matinsOverride?: Partial<
    Pick<
      LiturgyStep,
      | 'titleAr'
      | 'deaconProp'
      | 'deaconLocationAr'
      | 'deaconResponseAr'
      | 'deaconResponseCoptic'
      | 'kidsExplanationAr'
      | 'movementGuideAr'
      | 'teacherNoteAr'
      | 'curtainOpen'
    >
  >;
}

export interface QuizQuestion {
  id: string;
  questionAr: string;
  options: string[];
  correctIndex: number;
  explanationAr: string;
  /** Optional stepId to focus the 3D scene on when showing this question */
  relatedStepId: string;
}

export interface FreeMoveZoneInfo {
  zoneNameAr: string;
  directionAr: string;
  tipAr: string;
}
