import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type {
  CameraPresetId,
  DeaconProp,
  FreeMoveZoneInfo,
  LiturgyStep,
} from '../types/liturgy';
import type {
  AppMode,
  SanctuaryEngineAPI,
  SanctuaryEngineCallbacks,
} from './types';
import { buildSanctuary, type SanctuaryRefs } from './SanctuaryBuilder';
import {
  type CharacterRig,
  type ChoirDeaconRole,
  createCandleDeacon,
  createChoirDeacon,
  createDeacon,
  createPriest,
  IncenseParticleSystem,
} from './CharacterBuilder';

const CIRCUIT_RADIUS = 2.05;
const SANCTUARY_Y = 0.15;

function lerpAngle(current: number, target: number, alpha: number): number {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * Math.min(1, alpha);
}

function angleToCardinalAr(theta: number): string {
  const norm = ((theta % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  // theta = 0 -> West (+Z), PI/2 -> South (+X), PI -> East (-Z), 3PI/2 -> North (-X)
  if (norm >= Math.PI * 0.25 && norm < Math.PI * 0.75) return 'قبلي المذبح';
  if (norm >= Math.PI * 0.75 && norm < Math.PI * 1.25) return 'شرق المذبح';
  if (norm >= Math.PI * 1.25 && norm < Math.PI * 1.75) return 'بحري المذبح';
  return 'غرب المذبح';
}

function computeZoneInfo(x: number, z: number): FreeMoveZoneInfo {
  // Check doorways at z near 3.6
  if (Math.abs(z - 3.6) < 0.75) {
    if (Math.abs(x) < 1.15) {
      return {
        zoneNameAr: 'الباب الملوكي',
        directionAr: 'الغرب (وسط حجاب الهيكل)',
        tipAr:
          'الباب الملوكي مخصص للكاهن، ويدخل الشماس عادةً من الباب البحري أو القبلي احتراماً له.',
      };
    }
    if (x < -2.1) {
      return {
        zoneNameAr: 'الباب البحري (الشمالي)',
        directionAr: 'بحري (الشمال)',
        tipAr:
          'ممتاز! هذا أحد البابين الجانبيين اللذين يدخل ويخرج منهما الشماس بوقار.',
      };
    }
    if (x > 2.1) {
      return {
        zoneNameAr: 'الباب القبلي (الجنوبي)',
        directionAr: 'قبلي (الجنوب)',
        tipAr:
          'رائع! يدخل الشماس من الباب القبلي بالقدم اليمنى بوقار لخدمة المذبح.',
      };
    }
  }

  // Chorus / outside Iconostasis
  if (z > 3.6) {
    if (Math.abs(x + 2.45) < 1.1 && Math.abs(z - 5.55) < 1.1) {
      return {
        zoneNameAr: 'عند المنجلية القبطية (بحري)',
        directionAr: 'خورس الشمامسة — بحري',
        tipAr:
          'المنجلية القبطية تكون جهة بحري (الشمال) بعيداً عن منتصف الباب الملوكي لقراءة القراءات بالقبطي.',
      };
    }
    if (Math.abs(x - 2.45) < 1.1 && Math.abs(z - 5.55) < 1.1) {
      return {
        zoneNameAr: 'عند المنجلية العربية (قبلي)',
        directionAr: 'خورس الشمامسة — قبلي',
        tipAr:
          'المنجلية العربية تكون جهة قبلي (الجنوب) لقراءة الإنجيل والقراءات بالعربي ليسمعها الشعب، وبجوارها شماسان بالشموع!',
      };
    }
    if (Math.abs(x) < 1.25 && z < 6.4) {
      return {
        zoneNameAr: 'الممر الأوسط أمام الباب الملوكي',
        directionAr: 'خورس الشمامسة — الوسط',
        tipAr:
          'المنطقة أمام الباب الملوكي تظل مفتوحة وفارغة دائماً ليقف فيها الكاهن أثناء صلاة الشكر وإفنوتي ناي نان ورفع البخور.',
      };
    }
    return {
      zoneNameAr: 'خورس الشمامسة',
      directionAr: 'خارج الهيكل (الغرب)',
      tipAr:
        'في الخورس يقف الشمامسة بانتظام لترتيل أرباع الناقوس ومردات الصلاة ناظرين للشرق.',
    };
  }

  // Inside the Sanctuary around the Altar
  const angle = Math.atan2(x, z); // 0 = West, +PI/2 = South, PI/-PI = East, -PI/2 = North
  if (Math.abs(angle) > Math.PI * 0.72) {
    return {
      zoneNameAr: 'شرق المذبح (حضن الأب)',
      directionAr: 'الشرق',
      tipAr:
        'أنت الآن أمام حضن الأب! في دورات الأواشي يقف الشماس شرق المذبح عندما يكون الكاهن في الغرب.',
    };
  }
  if (angle >= Math.PI * 0.28 && angle <= Math.PI * 0.72) {
    return {
      zoneNameAr: 'قبلي المذبح (الجنوب)',
      directionAr: 'قبلي (يمين الناظر للشرق)',
      tipAr:
        'جهة قبلي هي يمين المذبح! في الدوران عكس عقارب الساعة نتحرك من الغرب إلى قبلي ثم الشرق.',
    };
  }
  if (angle <= -Math.PI * 0.28 && angle >= -Math.PI * 0.72) {
    return {
      zoneNameAr: 'بحري المذبح (الشمال)',
      directionAr: 'بحري (يسار الناظر للشرق)',
      tipAr:
        'جهة بحري هي يسار المذبح! من هنا نكمل الدورة عكس عقارب الساعة عائدين إلى الغرب.',
    };
  }
  return {
    zoneNameAr: 'غرب المذبح',
    directionAr: 'الغرب (أمام المذبح)',
    tipAr:
      'هنا يقف الكاهن ناظراً للشرق عند بدء رفع البخور، ويقف الشماس عن يمينه جهة قبلي.',
  };
}

export class SanctuaryEngine implements SanctuaryEngineAPI {
  private container: HTMLElement;
  private callbacks: SanctuaryEngineCallbacks;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;

  private sanctuaryRefs: SanctuaryRefs;
  private deacon: CharacterRig;
  private priest: CharacterRig;
  private candleDeacons: [CharacterRig, CharacterRig];
  private choirDeacons: { rig: CharacterRig; role: ChoirDeaconRole; phase: number }[] = [];
  private incense: IncenseParticleSystem;

  // State
  private mode: AppMode = 'guided';
  private currentStep: LiturgyStep | null = null;
  private isPlaying = true;
  private speed = 1;
  private elapsed = 0;
  private stepTime = 0;
  private circuitAngle = 0;
  private curtainProgress = 1; // 1 = open, 0 = closed
  private lastCircuitReport = '';
  private gospelStandFired = false;
  private lastZoneName = '';

  // Camera lerp state
  private cameraLerpActive = false;
  private camTargetPos = new THREE.Vector3(5.8, 6.2, 7.6);
  private camTargetLook = new THREE.Vector3(0, 1.0, 0.8);

  // Free-move state
  private freeMoveInput = { dx: 0, dz: 0 };
  private freeMoveTarget: THREE.Vector3 | null = null;
  private freeMoveBowing = false;
  private demoCircuitActive = false;
  private demoCircuitAngle = 0;
  private demoCircuitTravel = 0;
  private pointerDownPos = { x: 0, y: 0 };
  private raycaster = new THREE.Raycaster();
  private pointerNdc = new THREE.Vector2();

  // Temp vectors
  private tmpVec = new THREE.Vector3();
  private tmpPos = new THREE.Vector3();

  private rafId = 0;
  private clock = new THREE.Clock();
  private disposed = false;

  constructor(container: HTMLElement, callbacks: SanctuaryEngineCallbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 240);

    // Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(this.renderer.domElement);

    // Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x13101d);
    this.scene.fog = new THREE.FogExp2(0x13101d, 0.028);

    // Camera & OrbitControls
    this.camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 60);
    this.camera.position.set(5.8, 6.2, 7.6);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.06;
    this.controls.minDistance = 2.8;
    this.controls.maxDistance = 16.5;
    this.controls.target.set(0, 1.0, 0.8);
    this.controls.addEventListener('start', () => {
      this.cameraLerpActive = false;
    });

    // Lighting
    this.setupLighting();

    // Sanctuary Geometry
    const built = buildSanctuary();
    this.sanctuaryRefs = built.refs;
    this.scene.add(built.group);

    // Characters
    this.deacon = createDeacon();
    this.deacon.root.position.set(0.35, 0, 5.25);
    this.scene.add(this.deacon.root);

    this.priest = createPriest();
    this.priest.root.position.set(0, 0, 4.15);
    this.scene.add(this.priest.root);

    const cdLeft = createCandleDeacon();
    cdLeft.root.position.set(1.75, 0, 5.25);
    cdLeft.root.rotation.y = 0; // Facing WEST (+Z) toward the congregation!
    cdLeft.root.visible = false;

    const cdRight = createCandleDeacon();
    cdRight.root.position.set(3.15, 0, 5.25);
    cdRight.root.rotation.y = 0; // Facing WEST (+Z) toward the congregation!
    cdRight.root.visible = false;

    this.candleDeacons = [cdLeft, cdRight];
    this.scene.add(cdLeft.root, cdRight.root);

    // Two Full Deacons' Choirs (خورس الشمامسة البحري وخورس الشمامسة القبلي)
    // Placed symmetrically on both sides outside the Sanctuary, facing inward/East,
    // leaving the center aisle in front of the Royal Door completely OPEN!
    const choirLayout: {
      x: number;
      z: number;
      rotY: number;
      role: ChoirDeaconRole;
      scale: number;
    }[] = [
      // NORTH CHOIR (خورس الشمامسة البحري — 6 deacons in 2 rows)
      { x: -3.75, z: 4.65, rotY: Math.PI * 0.72, role: 'cymbals', scale: 0.96 },
      { x: -4.25, z: 5.45, rotY: Math.PI * 0.66, role: 'book', scale: 0.94 },
      { x: -4.25, z: 6.35, rotY: Math.PI * 0.68, role: 'triangle', scale: 0.92 },
      { x: -3.45, z: 6.65, rotY: Math.PI * 0.85, role: 'book', scale: 0.9 },
      { x: -2.65, z: 6.7, rotY: Math.PI * 0.92, role: 'book', scale: 0.86 },
      { x: -1.95, z: 6.65, rotY: Math.PI * 0.95, role: 'prayer', scale: 0.84 },

      // SOUTH CHOIR (خورس الشمامسة القبلي — 6 deacons in 2 rows)
      { x: 3.75, z: 4.65, rotY: -Math.PI * 0.72, role: 'cymbals', scale: 0.96 },
      { x: 4.25, z: 5.45, rotY: -Math.PI * 0.66, role: 'book', scale: 0.94 },
      { x: 4.25, z: 6.35, rotY: -Math.PI * 0.68, role: 'triangle', scale: 0.92 },
      { x: 3.45, z: 6.65, rotY: -Math.PI * 0.85, role: 'book', scale: 0.9 },
      { x: 2.65, z: 6.7, rotY: -Math.PI * 0.92, role: 'book', scale: 0.86 },
      { x: 1.95, z: 6.65, rotY: -Math.PI * 0.95, role: 'prayer', scale: 0.84 },
    ];

    choirLayout.forEach((slot, idx) => {
      const rig = createChoirDeacon(slot.role, slot.scale);
      rig.root.position.set(slot.x, 0, slot.z);
      rig.root.rotation.y = slot.rotY;
      this.scene.add(rig.root);
      this.choirDeacons.push({ rig, role: slot.role, phase: idx * 0.55 });
    });

    // Incense Smoke System
    this.incense = new IncenseParticleSystem(40);
    this.scene.add(this.incense.group);

    // Pointer events for Free-Move click-to-walk
    this.renderer.domElement.addEventListener('pointerdown', this.onPointerDown);
    this.renderer.domElement.addEventListener('pointerup', this.onPointerUp);

    this.clock.start();
    this.animate();
  }

  private setupLighting() {
    const ambient = new THREE.AmbientLight(0xfff1dc, 0.72);
    this.scene.add(ambient);

    const hemi = new THREE.HemisphereLight(0xffe7c2, 0x2c2238, 0.65);
    this.scene.add(hemi);

    // Main warm Sanctuary Spotlight
    const spot = new THREE.SpotLight(0xffdfb0, 2.4, 24, Math.PI / 3.2, 0.45, 1.1);
    spot.position.set(2.5, 9.5, 3.8);
    spot.target.position.set(0, 0.8, 0);
    spot.castShadow = true;
    spot.shadow.mapSize.set(1024, 1024);
    spot.shadow.bias = -0.0005;
    this.scene.add(spot, spot.target);

    // Soft warm directional fill from Chorus/West so Iconostasis & faces read clearly
    const fill = new THREE.DirectionalLight(0xffe9cc, 0.85);
    fill.position.set(-3.5, 5.2, 8.5);
    this.scene.add(fill);

    // Warm golden glow inside the Apse (حضن الأب)
    const apseGlow = new THREE.PointLight(0xffcb6b, 1.5, 8.5, 1.5);
    apseGlow.position.set(0, 2.8, -3.2);
    this.scene.add(apseGlow);
  }

  // =========================================================================
  // PUBLIC API (SanctuaryEngineAPI)
  // =========================================================================

  public setStep(step: LiturgyStep): void {
    this.currentStep = step;
    this.stepTime = 0;
    this.circuitAngle = 0;
    this.lastCircuitReport = '';
    this.gospelStandFired = false;

    if (this.mode !== 'free-move') {
      this.deacon.setProp(step.deaconProp);
      this.priest.setProp(step.priestProp);
      this.candleDeacons[0].root.visible = !!step.showCandleDeacons;
      this.candleDeacons[1].root.visible = !!step.showCandleDeacons;
      if (step.showCandleDeacons) {
        this.candleDeacons[0].root.position.set(1.75, 0, 5.25);
        this.candleDeacons[0].root.rotation.y = 0;
        this.candleDeacons[0].upperBody.rotation.x = 0;
        this.candleDeacons[1].root.position.set(3.15, 0, 5.25);
        this.candleDeacons[1].root.rotation.y = 0;
        this.candleDeacons[1].upperBody.rotation.x = 0;
      }

      // For circuit patterns, immediately place on circuit start for crisp transition
      if (step.movementPattern === 'altar-circuit-opposite') {
        this.priest.root.position.set(0, SANCTUARY_Y, CIRCUIT_RADIUS);
        this.deacon.root.position.set(0, SANCTUARY_Y, -CIRCUIT_RADIUS);
      } else if (step.movementPattern === 'altar-circuit-gospel') {
        this.priest.root.position.set(0, SANCTUARY_Y, CIRCUIT_RADIUS);
        this.deacon.root.position.set(
          CIRCUIT_RADIUS * Math.sin(0.58),
          SANCTUARY_Y,
          CIRCUIT_RADIUS * Math.cos(0.58)
        );
      } else if (step.movementPattern === 'enter-sanctuary') {
        this.deacon.root.position.set(3.2, 0, 4.85);
        this.priest.root.position.set(0, 0, 4.05);
      }

      this.setCameraPreset(step.cameraPreset);
    }
  }

  public setMode(mode: AppMode): void {
    this.mode = mode;
    this.demoCircuitActive = false;
    this.freeMoveTarget = null;
    this.sanctuaryRefs.targetMarker.visible = false;

    if (mode === 'free-move') {
      this.candleDeacons[0].root.visible = false;
      this.candleDeacons[1].root.visible = false;
      this.priest.setProp('cross');
      this.priest.root.position.set(0, SANCTUARY_Y, 1.85);
      this.priest.root.rotation.y = Math.PI; // Facing East
      this.lastZoneName = '';
      this.emitZoneIfChanged();
      this.setCameraPreset('overview');
    } else if (this.currentStep) {
      this.setStep(this.currentStep);
    }
  }

  public setPlaying(playing: boolean): void {
    this.isPlaying = playing;
  }

  public setSpeed(speed: number): void {
    this.speed = Math.max(0.25, Math.min(2.5, speed));
  }

  public setCameraPreset(preset: CameraPresetId): void {
    if (preset === 'overview') {
      this.camTargetPos.set(6.4, 6.7, 8.2);
      this.camTargetLook.set(0, 0.9, 1.0);
    } else if (preset === 'top') {
      this.camTargetPos.set(0, 11.2, 0.9);
      this.camTargetLook.set(0, 0.15, 0.0);
    } else if (preset === 'deacon') {
      const dp = this.deacon.root.position;
      this.camTargetPos.set(dp.x + 2.3, dp.y + 2.45, dp.z + 2.65);
      this.camTargetLook.set(dp.x, dp.y + 1.15, dp.z);
    } else if (preset === 'congregation') {
      this.camTargetPos.set(0, 3.25, 10.6);
      this.camTargetLook.set(0, 1.1, 2.4);
    } else if (preset === 'altar') {
      this.camTargetPos.set(2.9, 2.75, 3.15);
      this.camTargetLook.set(0, 1.05, 0);
    }
    this.cameraLerpActive = true;
  }

  public setShowCompassLabels(show: boolean): void {
    this.sanctuaryRefs.compassGroup.visible = show;
  }

  public setShowPathGuides(show: boolean): void {
    this.sanctuaryRefs.pathGuideGroup.visible = show;
  }

  public setFreeMoveProp(prop: DeaconProp): void {
    this.deacon.setProp(prop);
  }

  public setFreeMoveBowing(bowing: boolean): void {
    this.freeMoveBowing = bowing;
  }

  public setFreeMoveInput(dx: number, dz: number): void {
    this.freeMoveInput.dx = dx;
    this.freeMoveInput.dz = dz;
    if (Math.abs(dx) > 0.01 || Math.abs(dz) > 0.01) {
      this.freeMoveTarget = null;
      this.demoCircuitActive = false;
      this.sanctuaryRefs.targetMarker.visible = false;
    }
  }

  public triggerDemoCircuit(): void {
    if (this.mode !== 'free-move') return;
    this.freeMoveTarget = null;
    this.sanctuaryRefs.targetMarker.visible = false;
    this.demoCircuitActive = true;
    this.demoCircuitAngle = Math.atan2(this.deacon.root.position.x, this.deacon.root.position.z);
    this.demoCircuitTravel = 0;
  }

  public resetDeaconPosition(): void {
    this.demoCircuitActive = false;
    this.freeMoveTarget = null;
    this.sanctuaryRefs.targetMarker.visible = false;
    this.deacon.root.position.set(1.35, 0, 4.45);
    this.deacon.root.rotation.y = Math.PI;
    this.lastZoneName = '';
    this.emitZoneIfChanged();
  }

  public resize(width: number, height: number): void {
    if (this.disposed || width <= 0 || height <= 0) return;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    this.renderer.domElement.removeEventListener('pointerdown', this.onPointerDown);
    this.renderer.domElement.removeEventListener('pointerup', this.onPointerUp);
    this.controls.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }

  // =========================================================================
  // POINTER INTERACTION (FREE-MOVE CLICK-TO-WALK)
  // =========================================================================

  private onPointerDown = (e: PointerEvent) => {
    this.pointerDownPos.x = e.clientX;
    this.pointerDownPos.y = e.clientY;
  };

  private onPointerUp = (e: PointerEvent) => {
    if (this.mode !== 'free-move') return;
    const dist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
    if (dist > 8) return; // Was an OrbitControls drag, not a click

    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.sanctuaryRefs.floorMeshes, false);
    if (hits.length > 0) {
      const pt = hits[0].point;
      const clamped = this.clampWalkablePosition(pt.x, pt.z, pt.x, pt.z);
      const y = clamped.z <= 3.6 ? SANCTUARY_Y : 0;
      this.freeMoveTarget = new THREE.Vector3(clamped.x, y, clamped.z);
      this.demoCircuitActive = false;
      this.sanctuaryRefs.targetMarker.position.set(clamped.x, y + 0.025, clamped.z);
      this.sanctuaryRefs.targetMarker.visible = true;
    }
  };

  private clampWalkablePosition(
    nextX: number,
    nextZ: number,
    _prevX: number,
    prevZ: number
  ): { x: number; z: number } {
    // Outer Sanctuary & Chorus walls
    let x = Math.max(-4.65, Math.min(4.65, nextX));
    let z = Math.max(-3.85, Math.min(7.2, nextZ));

    // Altar + 4 Ciborium columns keep-out box (|x| < 1.32 && |z| < 1.32)
    const altarBound = 1.32;
    if (Math.abs(x) < altarBound && Math.abs(z) < altarBound) {
      const penX = altarBound - Math.abs(x);
      const penZ = altarBound - Math.abs(z);
      if (penX < penZ) {
        x = x >= 0 ? altarBound : -altarBound;
      } else {
        z = z >= 0 ? altarBound : -altarBound;
      }
    }

    // Two side Lecterns keep-out boxes at (-2.45, 5.55) and (+2.45, 5.55)
    for (const lx of [-2.45, 2.45]) {
      const lz = 5.55;
      if (Math.abs(x - lx) < 0.72 && Math.abs(z - lz) < 0.6) {
        const penX = 0.72 - Math.abs(x - lx);
        const penZ = 0.6 - Math.abs(z - lz);
        if (penX < penZ) {
          x = x >= lx ? lx + 0.72 : lx - 0.72;
        } else {
          z = z >= lz ? lz + 0.6 : lz - 0.6;
        }
      }
    }

    // Solid Iconostasis wall segments around z = 3.6
    // Door openings: Royal |x| < 0.72, North |x + 3.2| < 0.46, South |x - 3.2| < 0.46
    const inWallZ = z > 3.26 && z < 3.94;
    const inDoorway =
      Math.abs(x) < 0.72 || Math.abs(x + 3.2) < 0.46 || Math.abs(x - 3.2) < 0.46;

    if (inWallZ && !inDoorway) {
      if (prevZ <= 3.6) {
        z = 3.26;
      } else {
        z = 3.94;
      }
    }

    // Prevent crossing directly through solid wall in a single large step
    if ((prevZ <= 3.26 && z >= 3.94) || (prevZ >= 3.94 && z <= 3.26)) {
      if (!inDoorway) {
        z = prevZ <= 3.6 ? 3.26 : 3.94;
      }
    }

    return { x, z };
  }

  private emitZoneIfChanged() {
    const dp = this.deacon.root.position;
    const info = computeZoneInfo(dp.x, dp.z);
    if (info.zoneNameAr !== this.lastZoneName) {
      this.lastZoneName = info.zoneNameAr;
      this.callbacks.onZoneChange?.(info);
    }
  }

  // =========================================================================
  // MAIN ANIMATION LOOP
  // =========================================================================

  private animate = () => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.animate);

    const rawDt = Math.min(this.clock.getDelta(), 0.08);
    this.elapsed += rawDt;

    // 1. Update Camera Lerp & OrbitControls
    if (this.cameraLerpActive) {
      const alpha = Math.min(1, rawDt * 4.5);
      this.camera.position.lerp(this.camTargetPos, alpha);
      this.controls.target.lerp(this.camTargetLook, alpha);
      if (
        this.camera.position.distanceTo(this.camTargetPos) < 0.04 &&
        this.controls.target.distanceTo(this.camTargetLook) < 0.04
      ) {
        this.cameraLerpActive = false;
      }
    }
    this.controls.update();

    // 2. Animate Sanctuary Curtains
    const desiredCurtain =
      this.mode === 'free-move' ? 1 : this.currentStep?.curtainOpen ? 1 : 0;
    this.curtainProgress += (desiredCurtain - this.curtainProgress) * Math.min(1, rawDt * 4.2);
    const { leftCurtain, rightCurtain } = this.sanctuaryRefs;
    const closedOffset = 0.43;
    const openOffset = 0.74;
    const curX = closedOffset + (openOffset - closedOffset) * this.curtainProgress;
    const scaleX = 1 - 0.62 * this.curtainProgress;
    leftCurtain.position.x = -curX;
    leftCurtain.scale.x = scaleX;
    rightCurtain.position.x = curX;
    rightCurtain.scale.x = scaleX;

    // 3. Flicker Candles & Pulse Chevrons
    this.updateEnvironmentFX();

    // 4. Update Characters according to Mode
    let deaconMoving = false;
    let priestMoving = false;
    let deaconBowing = false;
    let priestIncensing = false;

    if (this.mode === 'free-move') {
      deaconMoving = this.updateFreeMove(rawDt);
      deaconBowing = this.freeMoveBowing;
      priestIncensing = false;
    } else if (this.currentStep) {
      const res = this.updateGuidedStep(rawDt, this.currentStep);
      deaconMoving = res.deaconMoving;
      priestMoving = res.priestMoving;
      deaconBowing = res.deaconBowing;
      priestIncensing = res.priestIncensing;
    }

    // 5. Character limb walking / bowing / censer swinging
    this.animateCharacterPose(this.deacon, deaconMoving, deaconBowing, false, rawDt);
    this.animateCharacterPose(this.priest, priestMoving, false, priestIncensing, rawDt);

    // Animate Choir Deacons (خورس الشمامسة البحري والقبلي):
    // Energetic cymbals & triangle during Verses of the Cymbals (Steps 3 & 5), gentle sway otherwise, bowing on Dismissal!
    const choirBowing =
      this.mode !== 'free-move' &&
      (this.currentStep?.id === 'prostration-dismissal' || deaconBowing);
    const chantingCymbals =
      this.currentStep?.id === 'three-altar-circuits' ||
      this.currentStep?.id === 'priest-cross-incense';
    for (const item of this.choirDeacons) {
      const { rig, role, phase } = item;
      const targetBow = choirBowing ? 0.52 : 0;
      const swayAmp = chantingCymbals ? 0.055 : 0.03;
      const breathSway = choirBowing
        ? 0
        : Math.sin(this.elapsed * (chantingCymbals ? 3.2 : 2.0) + phase) * swayAmp;
      rig.upperBody.rotation.x +=
        (targetBow + breathSway - rig.upperBody.rotation.x) * Math.min(1, rawDt * 6);

      if (role === 'cymbals' && this.isPlaying && !choirBowing) {
        const speedMult = chantingCymbals ? 7.5 : 4.2;
        const amp = chantingCymbals ? 0.24 : 0.1;
        const beat = Math.sin(this.elapsed * speedMult + phase) * amp;
        rig.leftArm.rotation.z = 0.18 + beat;
        rig.rightArm.rotation.z = -0.18 - beat;
      } else if (role === 'triangle' && this.isPlaying && !choirBowing) {
        const speedMult = chantingCymbals ? 10.5 : 6.0;
        const amp = chantingCymbals ? 0.16 : 0.08;
        const tap = Math.sin(this.elapsed * speedMult + phase) * amp;
        rig.rightArm.rotation.z = -0.15 + tap;
      }
    }

    // 6. Incense Particle System
    if (priestIncensing && this.priest.censerTip && this.isPlaying) {
      this.priest.censerTip.getWorldPosition(this.tmpVec);
      this.incense.update(rawDt, this.tmpVec);
    } else {
      this.incense.update(rawDt, null);
    }

    // 7. Update Character Floor Indicator Rings
    const dp = this.deacon.root.position;
    const pp = this.priest.root.position;
    const pulse = 1 + Math.sin(this.elapsed * 4.2) * 0.06;
    this.sanctuaryRefs.deaconRing.position.set(dp.x, dp.y + 0.022, dp.z);
    this.sanctuaryRefs.deaconRing.scale.setScalar(pulse);
    this.sanctuaryRefs.priestRing.position.set(pp.x, pp.y + 0.022, pp.z);
    this.sanctuaryRefs.priestRing.scale.setScalar(pulse);

    if (this.sanctuaryRefs.targetMarker.visible) {
      const tp = 1 + Math.sin(this.elapsed * 6) * 0.14;
      this.sanctuaryRefs.targetMarker.scale.setScalar(tp);
    }

    this.renderer.render(this.scene, this.camera);
  };

  private updateEnvironmentFX() {
    const t = this.elapsed;

    // Flicker Sanctuary + Character candle flames
    const allFlames = [
      ...this.sanctuaryRefs.candleFlames,
      ...this.deacon.candleFlames,
      ...this.priest.candleFlames,
      ...this.candleDeacons[0].candleFlames,
      ...this.candleDeacons[1].candleFlames,
    ];
    for (let i = 0; i < allFlames.length; i++) {
      const f = allFlames[i];
      const wave = Math.sin(t * 11 + i * 2.3) * 0.08 + Math.sin(t * 19 + i) * 0.05;
      f.scale.set(1 + wave * 0.6, 1 + wave * 1.4, 1 + wave * 0.6);
    }

    for (let i = 0; i < this.sanctuaryRefs.candleLights.length; i++) {
      const l = this.sanctuaryRefs.candleLights[i];
      l.intensity = 1.35 + Math.sin(t * 9 + i * 1.7) * 0.18;
    }

    // Sequential glowing wave along CCW path chevrons
    const chevrons = this.sanctuaryRefs.chevronMeshes;
    for (let i = 0; i < chevrons.length; i++) {
      const mat = chevrons[i].material as THREE.MeshBasicMaterial;
      const phase = (t * 2.2 - i * 0.45) % (Math.PI * 2);
      mat.opacity = 0.38 + 0.55 * (0.5 + 0.5 * Math.sin(phase));
    }
  }

  private animateCharacterPose(
    rig: CharacterRig,
    isMoving: boolean,
    isBowing: boolean,
    isIncensing: boolean,
    dt: number
  ) {
    // Leg swing while walking
    const targetLeg = isMoving ? Math.sin(this.elapsed * 7.5 * this.speed) * 0.36 : 0;
    rig.leftLeg.rotation.x += (targetLeg - rig.leftLeg.rotation.x) * Math.min(1, dt * 10);
    rig.rightLeg.rotation.x += (-targetLeg - rig.rightLeg.rotation.x) * Math.min(1, dt * 10);

    // Bowing (ميطانية / انحناء الرأس)
    const targetBow = isBowing ? 0.46 : 0;
    rig.upperBody.rotation.x += (targetBow - rig.upperBody.rotation.x) * Math.min(1, dt * 6);

    // Gentle censer swing when incensing
    if (rig.censerPivot) {
      const targetSwing = isIncensing && this.isPlaying ? Math.sin(this.elapsed * 4.5 * this.speed) * 0.34 : 0;
      rig.censerPivot.rotation.x +=
        (targetSwing - rig.censerPivot.rotation.x) * Math.min(1, dt * 8);
    }
  }

  private faceTarget(rig: CharacterRig, targetX: number, targetZ: number, dt: number) {
    const dx = targetX - rig.root.position.x;
    const dz = targetZ - rig.root.position.z;
    if (dx * dx + dz * dz < 0.0004) return;
    const desiredY = Math.atan2(dx, dz);
    rig.root.rotation.y = lerpAngle(rig.root.rotation.y, desiredY, dt * 7);
  }

  private moveRigToward(rig: CharacterRig, tx: number, ty: number, tz: number, speedMps: number, dt: number): boolean {
    const pos = rig.root.position;
    const dx = tx - pos.x;
    const dz = tz - pos.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.04) {
      pos.set(tx, ty, tz);
      return false;
    }
    const step = Math.min(dist, speedMps * dt);
    pos.x += (dx / dist) * step;
    pos.z += (dz / dist) * step;
    pos.y += (ty - pos.y) * Math.min(1, dt * 8);
    return true;
  }

  private updateGuidedStep(
    dt: number,
    step: LiturgyStep
  ): {
    deaconMoving: boolean;
    priestMoving: boolean;
    deaconBowing: boolean;
    priestIncensing: boolean;
  } {
    const activeDt = this.isPlaying ? dt * this.speed : 0;
    this.stepTime += activeDt;

    const pattern = step.movementPattern;
    let deaconMoving = false;
    let priestMoving = false;
    let deaconBowing = !!step.deaconBowing;
    const priestIncensing = !!step.priestIncensing;

    if (pattern === 'static') {
      deaconMoving = this.moveRigToward(
        this.deacon,
        step.deaconPos.x,
        step.deaconPos.y,
        step.deaconPos.z,
        2.6,
        dt
      );
      priestMoving = this.moveRigToward(
        this.priest,
        step.priestPos.x,
        step.priestPos.y,
        step.priestPos.z,
        2.6,
        dt
      );
      this.faceTarget(this.deacon, step.deaconLookAt.x, step.deaconLookAt.z, dt);
      this.faceTarget(this.priest, step.priestLookAt.x, step.priestLookAt.z, dt);
    } else if (pattern === 'altar-circuit-opposite') {
      // EXACT 6 HALF-CIRCUITS (٦ أنصاف = ٣ دورات):
      // Start: Priest at West (0), Deacon at East (PI)
      // Halves 1..5 (0 -> 5*PI): Both orbit opposite each other CCW
      // Half 6 (5*PI -> 6*PI): Priest completes 6th half (East -> North -> West)
      //   while Deacon (who just reached West at 5*PI!) bows at the Royal Door & EXITS the Sanctuary!
      const fiveHalves = Math.PI * 5;
      const sixHalves = Math.PI * 6;

      if (this.circuitAngle < fiveHalves) {
        this.circuitAngle += activeDt * 0.95;
        const pAngle = this.circuitAngle;
        const dAngle = this.circuitAngle + Math.PI;

        const px = CIRCUIT_RADIUS * Math.sin(pAngle);
        const pz = CIRCUIT_RADIUS * Math.cos(pAngle);
        const dx = CIRCUIT_RADIUS * Math.sin(dAngle);
        const dz = CIRCUIT_RADIUS * Math.cos(dAngle);

        this.priest.root.position.set(px, SANCTUARY_Y, pz);
        this.deacon.root.position.set(dx, SANCTUARY_Y, dz);

        this.faceTarget(this.priest, dx, dz, dt * 2.2);
        this.faceTarget(this.deacon, px, pz, dt * 2.2);

        deaconMoving = this.isPlaying;
        priestMoving = this.isPlaying;

        const halfNumber = Math.min(5, Math.floor(this.circuitAngle / Math.PI) + 1);
        const lapNumber = Math.min(3, Math.floor(this.circuitAngle / (Math.PI * 2)) + 1);
        const priestCardinalAr = angleToCardinalAr(pAngle);
        const deaconCardinalAr = angleToCardinalAr(dAngle);
        const withinHalf = (this.circuitAngle % Math.PI) / Math.PI; // 0..1

        // Exact 7 stations & movement prayers from the liturgical diagram:
        const halfNotes: string[] = [
          withinHalf < 0.35
            ? '١ - أوشية السلامة (أبونا: غرب | الشماس: شرق)'
            : 'النص ١ • أبونا يمشي قبلي «هذه الكائنة من أقاصي...» والشماس بحري',
          withinHalf < 0.35
            ? '٢ - أوشية الآباء (أبونا: شرق | الشماس: غرب)'
            : 'النص ٢ • أبونا يمشي بحري «حفظاً احفظهم لنا سنين كثيرة» والشماس قبلي',
          withinHalf < 0.35
            ? '٣ - أوشية الاجتماعات (أبونا: غرب | الشماس: شرق)'
            : 'النص ٣ • أبونا يمشي قبلي «اجعلها أن تكون...» والشماس بحري',
          withinHalf < 0.35
            ? '٤ - بيوت صلاة بيوت طهارة (أبونا: شرق | الشماس: غرب)'
            : 'النص ٤ • أبونا يمشي بحري للغرب والشماس يمشي قبلي للشرق',
          withinHalf < 0.35
            ? '٥ - قم أيها الرب الإله (أبونا: غرب | الشماس: شرق)'
            : 'النص ٥ • أبونا يمشي قبلي للشرق والشماس يمشي بحري للغرب',
        ];
        const halfNoteAr = halfNotes[halfNumber - 1];
        const key = `${halfNumber}-${withinHalf < 0.35 ? 'S' : 'M'}-${priestCardinalAr}-${deaconCardinalAr}`;
        if (key !== this.lastCircuitReport) {
          this.lastCircuitReport = key;
          this.callbacks.onCircuitProgress?.({
            priestCardinalAr,
            deaconCardinalAr,
            lapNumber,
            halfNumber,
            halfNoteAr,
          });
        }
      } else if (this.circuitAngle < sixHalves + 4.8) {
        // HALF 6: Station 6 ("أما شعبك") -> Priest walks North to Station 7 ("بالنعمة والرأفات")
        // then exits before the Royal Door to make the Cross of Incense (East -> North/Virgin -> West/Angels -> South/John -> East)!
        // Meanwhile Deacon (at West / عتبة باب الهيكل) bows & backs out facing East!
        this.circuitAngle += activeDt * 0.95;
        const half6Progress = this.circuitAngle - fiveHalves;

        if (this.circuitAngle < sixHalves) {
          const pAngle = this.circuitAngle;
          const px = CIRCUIT_RADIUS * Math.sin(pAngle);
          const pz = CIRCUIT_RADIUS * Math.cos(pAngle);
          this.priest.root.position.set(px, SANCTUARY_Y, pz);
          this.faceTarget(this.priest, 0, 0, dt * 2.2);
          priestMoving = this.isPlaying;
        } else if (this.circuitAngle < sixHalves + 1.2) {
          // Station 7 ("بالنعمة والرأفات") at West of Altar
          priestMoving = this.moveRigToward(this.priest, 0, SANCTUARY_Y, 1.95, 2.0, dt);
          this.faceTarget(this.priest, 0, -2, dt * 2.2);
        } else {
          // Priest exits before Royal Door & makes Cross of Incense: East -> North (Virgin) -> West (Angels) -> South (John) -> East!
          priestMoving = this.moveRigToward(this.priest, 0, 0, 4.1, 2.3, dt);
          const crossT = (this.circuitAngle - (sixHalves + 1.2)) / 3.6;
          const crossIdx = Math.min(4, Math.floor(crossT * 5));
          const dirs = [Math.PI, -Math.PI / 2, 0, Math.PI / 2, Math.PI];
          this.priest.root.rotation.y = lerpAngle(
            this.priest.root.rotation.y,
            dirs[crossIdx] ?? Math.PI,
            dt * 6
          );
        }

        if (half6Progress < 1.8) {
          // Deacon steps to عتبة باب الهيكل & bows/prostrates!
          deaconMoving = this.moveRigToward(this.deacon, 0.3, SANCTUARY_Y, 3.15, 2.2, dt);
          this.faceTarget(this.deacon, 0, -2, dt);
          deaconBowing = !deaconMoving;
        } else {
          // Deacon backs out (facing East!) into the Chorus!
          deaconMoving = this.moveRigToward(this.deacon, 0.35, 0, 5.2, 2.0, dt);
          this.faceTarget(this.deacon, 0, -2, dt);
        }

        const priestCardinalAr =
          this.circuitAngle >= sixHalves + 1.2
            ? 'أمام الهيكل (صليب البخور)'
            : angleToCardinalAr(Math.min(sixHalves, this.circuitAngle));
        const deaconCardinalAr =
          half6Progress < 1.8 ? 'يسجد عند عتبة باب الهيكل' : 'خرج بظهره من الهيكل';
        const halfNoteAr =
          this.circuitAngle < sixHalves
            ? '٦ - أما شعبك فليكن بالبركة (الشماس يسجد ويخرج بظهره!)'
            : this.circuitAngle < sixHalves + 1.2
              ? '٧ - بالنعمة والرأفات (أبونا: غرب المذبح)'
              : 'أبونا يخرج ويبخّر على شكل صليب: الثالوث ← العذراء ← الملائكة ← يوحنا المعمدان ← الثالوث';
        const phaseTag =
          this.circuitAngle < sixHalves ? '6' : this.circuitAngle < sixHalves + 1.2 ? '7' : 'X';
        const key = `6-${phaseTag}-${priestCardinalAr}-${deaconCardinalAr}`;
        if (key !== this.lastCircuitReport) {
          this.lastCircuitReport = key;
          this.callbacks.onCircuitProgress?.({
            priestCardinalAr,
            deaconCardinalAr,
            lapNumber: 3,
            halfNumber: 6,
            halfNoteAr,
          });
        }
      } else {
        // Finished all 6 half-circuits + Cross of Incense before Royal Door!
        // Hold Priest & Deacon standing cleanly before the Royal Door facing East (DO NOT restart the circuit!)
        this.moveRigToward(this.priest, 0, 0, 4.15, 2.0, dt);
        this.faceTarget(this.priest, 0, -2, dt * 2.0);
        this.moveRigToward(this.deacon, 0.35, 0, 5.25, 2.0, dt);
        this.faceTarget(this.deacon, 0, -2, dt * 2.0);
        const key = '6-DONE';
        if (key !== this.lastCircuitReport) {
          this.lastCircuitReport = key;
          this.callbacks.onCircuitProgress?.({
            priestCardinalAr: 'أمام الباب الملوكي (جاهز للأواشي)',
            deaconCardinalAr: 'خلف أبونا (جاهز للأواشي)',
            lapNumber: 3,
            halfNumber: 6,
            halfNoteAr: 'تمّت الـ ٦ أنصاف وصليب البخور — جاهز للمرحلة التالية (الأواشي)!',
          });
        }
      }
    } else if (pattern === 'altar-circuit-gospel') {
      // 1 full CCW lap (from Right/South -> East -> Left/North -> West), then Deacon stands on Right of Sanctuary Door with Cross & Priest holds Gospel!
      const oneLap = Math.PI * 2;
      if (this.circuitAngle < oneLap) {
        // During Gospel circuit: Priest holds BOTH Censer + Gospel (الشورية والبشارة), Deacon holds ONLY Cross (الصليب)!
        this.deacon.setProp('cross');
        this.priest.setProp('censer-and-gospel');
        this.circuitAngle += activeDt * 0.78;
        const pAngle = this.circuitAngle;
        const dAngle = this.circuitAngle + 0.58;

        const px = CIRCUIT_RADIUS * Math.sin(pAngle);
        const pz = CIRCUIT_RADIUS * Math.cos(pAngle);
        const dx = CIRCUIT_RADIUS * Math.sin(dAngle);
        const dz = CIRCUIT_RADIUS * Math.cos(dAngle);

        this.priest.root.position.set(px, SANCTUARY_Y, pz);
        this.deacon.root.position.set(dx, SANCTUARY_Y, dz);

        this.faceTarget(this.priest, dx, dz, dt * 2.2);
        this.faceTarget(this.deacon, px, pz, dt * 2.2);

        deaconMoving = this.isPlaying;
        priestMoving = this.isPlaying;

        const priestCardinalAr = angleToCardinalAr(pAngle);
        const deaconCardinalAr = angleToCardinalAr(dAngle);
        const key = `1-${priestCardinalAr}-${deaconCardinalAr}`;
        if (key !== this.lastCircuitReport) {
          this.lastCircuitReport = key;
          this.callbacks.onCircuitProgress?.({
            priestCardinalAr,
            deaconCardinalAr,
            lapNumber: 1,
          });
        }
      } else {
        // After the 1 lap finishes:
        // - Deacon stands on the RIGHT (South / قبلي) side of the Sanctuary door holding the Cross
        // - Priest holds the Gospel (البشارة) at the Royal Door
        // - Fire onGospelStandReady ONCE so "إسطاثي تيه ميتا فوفو" starts RIGHT HERE, and DO NOT loop!
        this.deacon.setProp('cross');
        this.priest.setProp('gospel');
        priestMoving = this.moveRigToward(this.priest, 0, 0.08, 3.95, 2.2, dt);
        this.faceTarget(this.priest, 2.2, 5.8, dt);
        deaconMoving = this.moveRigToward(this.deacon, 1.15, 0, 4.15, 2.4, dt);
        this.faceTarget(this.deacon, 0, 9.5, dt);

        if (!this.gospelStandFired && !deaconMoving) {
          this.gospelStandFired = true;
          this.callbacks.onGospelStandReady?.();
          this.callbacks.onCircuitProgress?.({
            priestCardinalAr: 'أمام الباب (يمسك البشارة)',
            deaconCardinalAr: 'يمين الهيكل (يمسك الصليب)',
            lapNumber: 1,
            halfNoteAr: 'الشماس وقف على يمين الهيكل بالصليب ويرتل: قفوا بخوف الله لسماع الإنجيل المقدس!',
          });
        }
      }
    } else if (pattern === 'priest-cross-incense') {
      // Complete 18s Incense Procession cycle (runs ONCE cleanly, then holds at handoff without looping!):
      // 0..3.8s:    1st circuit around Altar inside Sanctuary
      // 3.8..7.2s:  Cross of Incense before Royal Door (East -> North -> West -> South -> East)
      // 7.2..11.8s: Church / Chorus Incense Circuit (Figure-8 ∞)
      // 11.8..15.6s: 2nd circuit around Altar inside Sanctuary (Return Prayer / سر الرجعة)
      // 15.6..18.0s: Priest hands Censer back to Deacon & stops!
      const cycle = Math.min(18.0, this.stepTime);
      if (cycle < 3.8) {
        this.priest.setProp('censer');
        this.deacon.setProp('none');
        const ang = (cycle / 3.8) * Math.PI * 2;
        const px = CIRCUIT_RADIUS * Math.sin(ang);
        const pz = CIRCUIT_RADIUS * Math.cos(ang);
        this.priest.root.position.set(px, SANCTUARY_Y, pz);
        this.faceTarget(this.priest, 0, 0, dt * 2.2);
        priestMoving = this.isPlaying;
        deaconMoving = this.moveRigToward(this.deacon, 1.4, 0, 4.9, 2.0, dt);
        this.faceTarget(this.deacon, 0, 2, dt);
      } else if (cycle < 7.2) {
        this.priest.setProp('censer');
        this.deacon.setProp('none');
        priestMoving = this.moveRigToward(this.priest, 0, 0, 4.15, 2.4, dt);
        const crossPhase = Math.floor(((cycle - 3.8) / 3.4) * 5);
        const dirs = [Math.PI, -Math.PI / 2, 0, Math.PI / 2, Math.PI];
        this.priest.root.rotation.y = lerpAngle(
          this.priest.root.rotation.y,
          dirs[crossPhase] ?? Math.PI,
          dt * 6.5
        );
        this.moveRigToward(this.deacon, 1.4, 0, 5.1, 1.8, dt);
        this.faceTarget(this.deacon, 0, 4.15, dt);
      } else if (cycle < 11.8) {
        // Church / Chorus Incense Circuit in Figure-8 (∞) per madraset-elshamamsa.com!
        this.priest.setProp('censer');
        this.deacon.setProp('none');
        const t = (cycle - 7.2) / 4.6; // 0..1
        const loopAng = t * Math.PI * 2;
        const cx = -1.75 * Math.sin(loopAng);
        const cz = 5.45 - 1.05 * Math.sin(loopAng * 2) * 0.65 - 0.65 * Math.cos(loopAng);
        priestMoving = this.moveRigToward(this.priest, cx, 0, cz, 3.4, dt);
        const nextAng = loopAng + 0.14;
        const nx = -1.75 * Math.sin(nextAng);
        const nz = 5.45 - 1.05 * Math.sin(nextAng * 2) * 0.65 - 0.65 * Math.cos(nextAng);
        this.faceTarget(this.priest, nx, nz, dt * 2.5);
        this.moveRigToward(this.deacon, 1.5, 0, 4.7, 1.8, dt);
        this.faceTarget(this.deacon, cx, cz, dt);
      } else if (cycle < 15.6) {
        // 2nd Altar Circuit (سر الرجعة)
        this.priest.setProp('censer');
        this.deacon.setProp('none');
        const ang = ((cycle - 11.8) / 3.8) * Math.PI * 2;
        const px = CIRCUIT_RADIUS * Math.sin(ang);
        const pz = CIRCUIT_RADIUS * Math.cos(ang);
        this.priest.root.position.set(px, SANCTUARY_Y, pz);
        this.faceTarget(this.priest, 0, 0, dt * 2.2);
        priestMoving = this.isPlaying;
        deaconMoving = this.moveRigToward(this.deacon, 1.35, SANCTUARY_Y, 2.55, 2.0, dt);
        this.faceTarget(this.deacon, 0, 2.0, dt);
      } else {
        // Priest hands Censer back to Deacon!
        priestMoving = this.moveRigToward(this.priest, 0.45, SANCTUARY_Y, 2.35, 2.2, dt);
        deaconMoving = this.moveRigToward(this.deacon, 1.15, SANCTUARY_Y, 2.45, 2.2, dt);
        this.faceTarget(this.priest, 1.15, 2.45, dt * 2.2);
        this.faceTarget(this.deacon, 0.45, 2.35, dt * 2.2);
        if (cycle > 16.4) {
          this.priest.setProp('none');
          this.deacon.setProp('censer');
        }
      }
    } else if (pattern === 'enter-sanctuary') {
      // Loop 10.5s: Deacon enters South Door (3.2, 0, 4.85) -> (3.2, 0.15, 2.75) -> (1.15, 0.15, 1.75)
      // Priest enters Royal Door (0, 0, 4.05) -> (0, 0.15, 1.9)
      const cycle = this.stepTime % 10.5;
      if (cycle < 0.15 && this.isPlaying) {
        this.deacon.root.position.set(3.2, 0, 4.85);
        this.priest.root.position.set(0, 0, 4.05);
      }

      if (cycle < 2.2) {
        deaconMoving = this.moveRigToward(this.deacon, 3.2, SANCTUARY_Y, 2.75, 1.35, activeDt || dt);
        this.faceTarget(this.deacon, 3.2, 2.0, dt);
      } else if (cycle < 5.0) {
        deaconMoving = this.moveRigToward(
          this.deacon,
          step.deaconPos.x,
          step.deaconPos.y,
          step.deaconPos.z,
          1.35,
          activeDt || dt
        );
        this.faceTarget(this.deacon, step.deaconPos.x, step.deaconPos.z, dt);
      } else {
        this.deacon.root.position.set(step.deaconPos.x, step.deaconPos.y, step.deaconPos.z);
        this.faceTarget(this.deacon, step.deaconLookAt.x, step.deaconLookAt.z, dt);
      }

      if (cycle < 3.6) {
        priestMoving = this.moveRigToward(
          this.priest,
          step.priestPos.x,
          step.priestPos.y,
          step.priestPos.z,
          1.1,
          activeDt || dt
        );
        this.faceTarget(this.priest, 0, -2, dt);
      } else {
        this.priest.root.position.set(step.priestPos.x, step.priestPos.y, step.priestPos.z);
        this.faceTarget(this.priest, step.priestLookAt.x, step.priestLookAt.z, dt);
      }
    } else if (pattern === 'nave-incense') {
      // Priest gently moves & sways in Chorus incensing icons & congregation
      const swayX = Math.sin(this.stepTime * 0.7) * 1.15;
      const swayZ = 5.35 + Math.cos(this.stepTime * 0.7) * 0.35;
      priestMoving = this.moveRigToward(this.priest, swayX, 0, swayZ, 1.5, dt);
      this.faceTarget(this.priest, swayX * 1.4, 8.2, dt);

      deaconMoving = this.moveRigToward(
        this.deacon,
        step.deaconPos.x,
        step.deaconPos.y,
        step.deaconPos.z,
        1.8,
        dt
      );
      this.faceTarget(this.deacon, this.priest.root.position.x, this.priest.root.position.z, dt);
    } else if (pattern === 'efnoti-four-directions') {
      // Priest stands at Royal Door blessing 4 directions with 3-candle Cross.
      // Deacon waits INSIDE the Sanctuary holding Censer + Incense Box, then steps forward to hand them to Priest!
      this.moveRigToward(
        this.priest,
        step.priestPos.x,
        step.priestPos.y,
        step.priestPos.z,
        2.5,
        dt
      );

      const seg = Math.floor((this.stepTime % 13.5) / 2.7);
      // 0: East (PI), 1: North (-PI/2), 2: West (0), 3: South (+PI/2), 4: Priest turns East & Deacon hands Censer+Box from inside Sanctuary!
      const angles = [Math.PI, -Math.PI / 2, 0, Math.PI / 2, Math.PI];
      const targetAngle = angles[seg] ?? Math.PI;
      this.priest.root.rotation.y = lerpAngle(this.priest.root.rotation.y, targetAngle, dt * 4.5);

      if (seg < 4) {
        this.priest.setProp('triple-candle-cross');
        this.deacon.setProp('censer-and-box');
        deaconMoving = this.moveRigToward(
          this.deacon,
          step.deaconPos.x,
          step.deaconPos.y,
          step.deaconPos.z,
          2.2,
          dt
        );
        this.faceTarget(this.deacon, step.priestPos.x, step.priestPos.z, dt);
      } else {
        // After Priest finishes Efnoti Nai Nan, Deacon steps up from inside Sanctuary to hand Censer & Incense Box!
        deaconMoving = this.moveRigToward(this.deacon, 0.45, SANCTUARY_Y, 3.15, 2.0, dt);
        this.faceTarget(this.deacon, 0, 3.85, dt);
        this.priest.setProp('censer');
      }
    } else if (pattern === 'post-gospel-dismissal') {
      // Runs ONCE (does NOT loop!):
      // 0..3.4s: Deacon brings Gospel inside Sanctuary toward Altar
      // 3.4..6.2s: Second deacon takes it & ALL deacons come out together in front of Sanctuary
      // 6.2s+: ALL deacons STAY PROSTRATED/BOWING together for the ENTIRE Absolution audio until the app stops!
      const cycle = Math.min(11.0, this.stepTime);
      const [d2, d3] = this.candleDeacons;
      d2.root.visible = true;
      d3.root.visible = true;

      if (cycle < 3.4) {
        this.deacon.setProp('gospel-cross');
        this.priest.setProp('cross');
        deaconMoving = this.moveRigToward(this.deacon, 0.85, SANCTUARY_Y, 2.05, 2.0, dt);
        this.faceTarget(this.deacon, 0, 0, dt);
        this.moveRigToward(this.priest, 0, 0, 4.15, 2.0, dt);
        this.faceTarget(this.priest, 0, -2, dt);
        // Second deacon inside/near South door waiting to receive Gospel
        this.moveRigToward(d2, -0.95, SANCTUARY_Y, 2.3, 2.0, dt);
        this.faceTarget(d2, 0.85, 2.05, dt);
        this.moveRigToward(d3, 1.45, 0, 5.15, 2.0, dt);
        this.faceTarget(d3, 0, -2, dt);
        d2.upperBody.rotation.x += (0 - d2.upperBody.rotation.x) * Math.min(1, dt * 6);
        d3.upperBody.rotation.x += (0 - d3.upperBody.rotation.x) * Math.min(1, dt * 6);
      } else if (cycle < 6.8) {
        // Second deacon takes Gospel & all deacons exit outside Sanctuary together
        this.deacon.setProp('none');
        deaconMoving = this.moveRigToward(this.deacon, 0.35, 0, 5.25, 2.1, dt);
        this.faceTarget(this.deacon, 0, -2, dt);
        this.moveRigToward(d2, -0.65, 0, 5.25, 2.1, dt);
        this.faceTarget(d2, 0, -2, dt);
        this.moveRigToward(d3, 1.25, 0, 5.25, 2.1, dt);
        this.faceTarget(d3, 0, -2, dt);
        this.moveRigToward(this.priest, 0, 0, 4.15, 2.0, dt);
        this.faceTarget(this.priest, 0, -2, dt);
      } else {
        // ALL deacons prostrate / bow together before Sanctuary for Dismissal!
        this.deacon.setProp('none');
        deaconBowing = true;
        this.moveRigToward(this.deacon, 0.35, 0, 5.25, 2.0, dt);
        this.faceTarget(this.deacon, 0, -2, dt);
        this.moveRigToward(d2, -0.65, 0, 5.25, 2.0, dt);
        this.faceTarget(d2, 0, -2, dt);
        this.moveRigToward(d3, 1.25, 0, 5.25, 2.0, dt);
        this.faceTarget(d3, 0, -2, dt);
        d2.upperBody.rotation.x += (0.58 - d2.upperBody.rotation.x) * Math.min(1, dt * 6);
        d3.upperBody.rotation.x += (0.58 - d3.upperBody.rotation.x) * Math.min(1, dt * 6);
        this.moveRigToward(this.priest, 0, 0, 4.15, 2.0, dt);
        this.faceTarget(this.priest, 0, 7, dt);
      }
    }

    return { deaconMoving, priestMoving, deaconBowing, priestIncensing };
  }

  private updateFreeMove(dt: number): boolean {
    const dp = this.deacon.root.position;
    let moving = false;

    if (this.demoCircuitActive) {
      // Walk to circuit radius first, then orbit one full CCW circle
      const targetX = CIRCUIT_RADIUS * Math.sin(this.demoCircuitAngle);
      const targetZ = CIRCUIT_RADIUS * Math.cos(this.demoCircuitAngle);
      const distToRing = Math.hypot(targetX - dp.x, targetZ - dp.z);

      if (distToRing > 0.12 && this.demoCircuitTravel === 0) {
        moving = this.moveRigToward(this.deacon, targetX, SANCTUARY_Y, targetZ, 2.2, dt);
        this.faceTarget(this.deacon, targetX, targetZ, dt * 1.5);
      } else {
        const dTheta = dt * 0.75 * this.speed;
        this.demoCircuitAngle += dTheta;
        this.demoCircuitTravel += dTheta;
        const nx = CIRCUIT_RADIUS * Math.sin(this.demoCircuitAngle);
        const nz = CIRCUIT_RADIUS * Math.cos(this.demoCircuitAngle);
        dp.set(nx, SANCTUARY_Y, nz);
        // Face tangent direction along CCW circle
        const tx = Math.cos(this.demoCircuitAngle);
        const tz = -Math.sin(this.demoCircuitAngle);
        this.deacon.root.rotation.y = lerpAngle(
          this.deacon.root.rotation.y,
          Math.atan2(tx, tz),
          dt * 8
        );
        moving = true;

        if (this.demoCircuitTravel >= Math.PI * 2) {
          this.demoCircuitActive = false;
        }
      }
      this.emitZoneIfChanged();
      return moving;
    }

    // Keyboard / D-pad movement
    const { dx, dz } = this.freeMoveInput;
    if (Math.abs(dx) > 0.01 || Math.abs(dz) > 0.01) {
      const len = Math.hypot(dx, dz) || 1;
      const moveSpeed = 2.6 * this.speed;
      const nextX = dp.x + (dx / len) * moveSpeed * dt;
      const nextZ = dp.z + (dz / len) * moveSpeed * dt;
      const clamped = this.clampWalkablePosition(nextX, nextZ, dp.x, dp.z);
      const targetY = clamped.z <= 3.6 ? SANCTUARY_Y : 0;

      if (Math.hypot(clamped.x - dp.x, clamped.z - dp.z) > 0.001) {
        dp.x = clamped.x;
        dp.z = clamped.z;
        dp.y += (targetY - dp.y) * Math.min(1, dt * 10);
        this.deacon.root.rotation.y = lerpAngle(
          this.deacon.root.rotation.y,
          Math.atan2(dx, dz),
          dt * 9
        );
        moving = true;
      }
      this.emitZoneIfChanged();
      return moving;
    }

    // Click-to-walk target movement
    if (this.freeMoveTarget) {
      const dist = Math.hypot(this.freeMoveTarget.x - dp.x, this.freeMoveTarget.z - dp.z);
      if (dist < 0.08) {
        this.freeMoveTarget = null;
        this.sanctuaryRefs.targetMarker.visible = false;
        return false;
      }
      const moveSpeed = 2.5 * this.speed;
      const step = Math.min(dist, moveSpeed * dt);
      const nextX = dp.x + ((this.freeMoveTarget.x - dp.x) / dist) * step;
      const nextZ = dp.z + ((this.freeMoveTarget.z - dp.z) / dist) * step;
      const clamped = this.clampWalkablePosition(nextX, nextZ, dp.x, dp.z);
      const targetY = clamped.z <= 3.6 ? SANCTUARY_Y : 0;

      this.tmpPos.set(dp.x, dp.y, dp.z);
      dp.x = clamped.x;
      dp.z = clamped.z;
      dp.y += (targetY - dp.y) * Math.min(1, dt * 10);

      // If blocked by obstacle, stop gracefully
      if (Math.hypot(dp.x - this.tmpPos.x, dp.z - this.tmpPos.z) < 0.0005) {
        this.freeMoveTarget = null;
        this.sanctuaryRefs.targetMarker.visible = false;
        return false;
      }

      this.faceTarget(this.deacon, this.freeMoveTarget.x, this.freeMoveTarget.z, dt * 1.6);
      this.emitZoneIfChanged();
      return true;
    }

    return false;
  }
}
