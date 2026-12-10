import * as THREE from 'three';
import { createSmokeTexture } from './textures';

export interface CharacterRig {
  root: THREE.Group;
  upperBody: THREE.Group;
  headGroup: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  props: Record<string, THREE.Object3D>;
  censerPivot?: THREE.Group;
  censerTip?: THREE.Object3D;
  candleFlames: THREE.Mesh[];
  setProp: (propName: string) => void;
}

function makeMiniCross(size: number, mat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const t = size * 0.16;
  const v = new THREE.Mesh(new THREE.BoxGeometry(t, size, t), mat);
  const h = new THREE.Mesh(new THREE.BoxGeometry(size * 0.72, t, t), mat);
  h.position.y = size * 0.12;
  g.add(v, h);
  return g;
}

function makeHandCenser(brassMat: THREE.Material): {
  group: THREE.Group;
  pivot: THREE.Group;
  tip: THREE.Object3D;
} {
  const group = new THREE.Group();
  const pivot = new THREE.Group();
  group.add(pivot);

  // 3 chains hanging down
  const chainMat = new THREE.MeshStandardMaterial({
    color: 0xd9a83e,
    roughness: 0.35,
    metalness: 0.8,
  });
  for (let i = 0; i < 3; i++) {
    const ang = (i * Math.PI * 2) / 3;
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.3, 6), chainMat);
    chain.position.set(Math.cos(ang) * 0.032, -0.15, Math.sin(ang) * 0.032);
    pivot.add(chain);
  }

  // Dome lid
  const lid = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    brassMat
  );
  lid.position.y = -0.28;
  pivot.add(lid);

  // Bowl cup
  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.058, 0.036, 0.08, 12),
    brassMat
  );
  bowl.position.y = -0.34;
  pivot.add(bowl);

  // Glowing ember inside
  const ember = new THREE.Mesh(
    new THREE.SphereGeometry(0.032, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xff6b2b })
  );
  ember.position.y = -0.3;
  pivot.add(ember);

  const tip = new THREE.Object3D();
  tip.position.set(0, -0.27, 0);
  pivot.add(tip);

  return { group, pivot, tip };
}

function makeLitCandle(
  height: number,
  waxMat: THREE.Material,
  flameMat: THREE.Material
): { group: THREE.Group; flame: THREE.Mesh } {
  const group = new THREE.Group();
  const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, height, 10), waxMat);
  wax.position.y = height / 2;
  group.add(wax);

  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.075, 8), flameMat);
  flame.position.y = height + 0.038;
  group.add(flame);

  return { group, flame };
}

function addFriendlyFace(
  headGroup: THREE.Group,
  skinMat: THREE.Material,
  hairMat: THREE.Material,
  withBeard = false
) {
  // Head sphere (facing +Z)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.145, 20, 18), skinMat);
  head.castShadow = true;
  headGroup.add(head);

  // Eyes
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1e1815 });
  const eyeGeo = new THREE.SphereGeometry(0.017, 10, 10);
  for (const sx of [-0.048, 0.048]) {
    const eye = new THREE.Mesh(eyeGeo, eyeMat);
    eye.position.set(sx, 0.02, 0.128);
    headGroup.add(eye);
  }

  // Gentle smile arc
  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.03, 0.006, 6, 12, Math.PI),
    new THREE.MeshBasicMaterial({ color: 0x7c3f2c })
  );
  smile.position.set(0, -0.032, 0.13);
  smile.rotation.z = Math.PI;
  headGroup.add(smile);

  if (withBeard) {
    // Full dignified Coptic Orthodox Priest's beard & mustache (لحية كهنوتية أرثوذكسية وقورة)
    const beardUpper = new THREE.Mesh(
      new THREE.SphereGeometry(0.125, 16, 12, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.58),
      hairMat
    );
    beardUpper.position.set(0, -0.04, 0.045);
    beardUpper.scale.set(0.95, 1.35, 0.88);
    headGroup.add(beardUpper);

    const beardLower = new THREE.Mesh(
      new THREE.ConeGeometry(0.095, 0.16, 12),
      hairMat
    );
    beardLower.rotation.x = Math.PI;
    beardLower.position.set(0, -0.17, 0.08);
    headGroup.add(beardLower);

    // Mustache
    const mustache = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, 0.022, 0.03),
      hairMat
    );
    mustache.position.set(0, -0.02, 0.135);
    headGroup.add(mustache);
  }
}

/**
 * Stylized Coptic Orthodox Deacon (~1.62m tall, facing local +Z)
 */
export function createDeacon(): CharacterRig {
  const root = new THREE.Group();
  const candleFlames: THREE.Mesh[] = [];

  const whiteTuniaMat = new THREE.MeshStandardMaterial({
    color: 0xfbf9f4,
    roughness: 0.62,
  });
  const crimsonMat = new THREE.MeshStandardMaterial({
    color: 0xb91c2b,
    roughness: 0.55,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xdfa938,
    roughness: 0.3,
    metalness: 0.72,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xe6b68a,
    roughness: 0.7,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x261b14,
    roughness: 0.85,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: 0x221b18,
    roughness: 0.6,
  });
  const waxMat = new THREE.MeshStandardMaterial({ color: 0xfff8e6, roughness: 0.55 });
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xffd25a });

  // Articulated legs underneath robe
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.085, 0.42, 0);
  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.085, 0.42, 0);

  for (const leg of [leftLeg, rightLeg]) {
    const legMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.38, 10), whiteTuniaMat);
    legMesh.position.y = -0.19;
    leg.add(legMesh);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.055, 0.15), shoeMat);
    shoe.position.set(0, -0.39, 0.025);
    leg.add(shoe);
  }
  root.add(leftLeg, rightLeg);

  // Lower skirt of Tunia (تونية)
  const lowerRobe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.175, 0.245, 0.74, 20),
    whiteTuniaMat
  );
  lowerRobe.position.y = 0.48;
  lowerRobe.castShadow = true;
  root.add(lowerRobe);

  // Gold hem trim on Tunia
  const goldHem = new THREE.Mesh(new THREE.CylinderGeometry(0.242, 0.248, 0.045, 20), goldMat);
  goldHem.position.y = 0.135;
  root.add(goldHem);

  // Upper Body pivot (at waist y = 0.85, bends forward when bowing)
  const upperBody = new THREE.Group();
  upperBody.position.set(0, 0.85, 0);
  root.add(upperBody);

  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.165, 0.175, 0.46, 18),
    whiteTuniaMat
  );
  torso.position.y = 0.23;
  torso.castShadow = true;
  upperBody.add(torso);

  // Red & Gold Batrashil (البطرشيل) sash over left shoulder crossing chest & back
  const sashFront = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.48, 0.025), crimsonMat);
  sashFront.position.set(0.0, 0.23, 0.172);
  sashFront.rotation.z = -0.52;
  upperBody.add(sashFront);

  const sashFrontBorder = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.48, 0.016), goldMat);
  sashFrontBorder.position.set(0.0, 0.23, 0.168);
  sashFrontBorder.rotation.z = -0.52;
  upperBody.add(sashFrontBorder);

  const sashBack = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.48, 0.025), crimsonMat);
  sashBack.position.set(0.0, 0.23, -0.172);
  sashBack.rotation.z = 0.52;
  upperBody.add(sashBack);

  // Gold cross emblem on Batrashil chest
  const chestCross = makeMiniCross(0.08, goldMat);
  chestCross.position.set(0, 0.24, 0.19);
  upperBody.add(chestCross);

  // Head Group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.59, 0);
  addFriendlyFace(headGroup, skinMat, hairMat, false);

  // Dark hair cap
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.153, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hairCap.position.y = 0.015;
  hairCap.rotation.x = -0.15;
  headGroup.add(hairCap);
  upperBody.add(headGroup);

  // Articulated Left & Right Arms
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.21, 0.41, 0);
  const rightArm = new THREE.Group();
  rightArm.position.set(0.21, 0.41, 0);

  for (const arm of [leftArm, rightArm]) {
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.06, 0.36, 12), whiteTuniaMat);
    sleeve.position.y = -0.17;
    sleeve.castShadow = true;
    arm.add(sleeve);

    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.061, 0.062, 0.03, 12), goldMat);
    cuff.position.y = -0.34;
    arm.add(cuff);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), skinMat);
    hand.position.y = -0.38;
    arm.add(hand);
  }
  upperBody.add(leftArm, rightArm);

  // =========================================================================
  // SWAPPABLE PROPS FOR DEACON
  // =========================================================================
  const props: Record<string, THREE.Object3D> = {};

  // 1. Hand Cross ('cross') in Right Hand
  const crossProp = makeMiniCross(0.24, goldMat);
  crossProp.position.set(0, -0.38, 0.12);
  crossProp.rotation.x = -0.35;
  rightArm.add(crossProp);
  props['cross'] = crossProp;

  // 2. Gospel Book + Cross ('gospel-cross') held to chest (for Gospel Circuit & Reading)
  const gospelGroup = new THREE.Group();
  gospelGroup.position.set(0, 0.24, 0.28);
  const gospelBook = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.3, 0.065), crimsonMat);
  gospelBook.castShadow = true;
  gospelGroup.add(gospelBook);

  const gospelBorder = new THREE.Mesh(new THREE.BoxGeometry(0.255, 0.315, 0.045), goldMat);
  gospelGroup.add(gospelBorder);

  const gospelFrontCross = makeMiniCross(0.16, goldMat);
  gospelFrontCross.position.set(0, 0, 0.042);
  gospelGroup.add(gospelFrontCross);

  const gospelTopCross = makeMiniCross(0.18, goldMat);
  gospelTopCross.position.set(0, 0.22, 0.01);
  gospelGroup.add(gospelTopCross);

  upperBody.add(gospelGroup);
  props['gospel-cross'] = gospelGroup;

  // 3. Censer ('censer') held in Right Hand
  const censerObj = makeHandCenser(goldMat);
  censerObj.group.position.set(0, -0.37, 0.08);
  rightArm.add(censerObj.group);
  props['censer'] = censerObj.group;

  // 4. Lit Candle ('candle') held in Right Hand
  const candleObj = makeLitCandle(0.38, waxMat, flameMat);
  candleObj.group.position.set(0, -0.36, 0.12);
  rightArm.add(candleObj.group);
  candleFlames.push(candleObj.flame);
  props['candle'] = candleObj.group;

  // 5. Incense Box ('incense-box' — درج البخور) held in Left Hand
  const incenseBoxGroup = new THREE.Group();
  const boxBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.075, 0.08, 16),
    goldMat
  );
  incenseBoxGroup.add(boxBody);
  const boxLid = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
    goldMat
  );
  boxLid.position.y = 0.035;
  incenseBoxGroup.add(boxLid);
  const boxCross = makeMiniCross(0.055, goldMat);
  boxCross.position.y = 0.135;
  incenseBoxGroup.add(boxCross);
  incenseBoxGroup.position.set(0.04, -0.37, 0.12);
  leftArm.add(incenseBoxGroup);
  props['incense-box'] = incenseBoxGroup;

  // Default arm poses adjusted by setProp
  const setProp = (propName: string) => {
    for (const [key, obj] of Object.entries(props)) {
      obj.visible = key === propName;
    }
    if (propName === 'censer-and-box') {
      // Right hand holds Censer (below hook), Left hand holds Incense Box!
      props['censer'].visible = true;
      props['incense-box'].visible = true;
      leftArm.rotation.set(-0.72, 0, 0.12);
      rightArm.rotation.set(-0.68, 0, -0.08);
    } else if (propName === 'incense-box') {
      leftArm.rotation.set(-0.78, 0, 0.18);
      rightArm.rotation.set(-0.42, 0, -0.18);
    } else if (propName === 'gospel-cross') {
      // Both arms raised to hold Gospel book to chest
      leftArm.rotation.set(-0.95, 0, 0.32);
      rightArm.rotation.set(-0.95, 0, -0.32);
    } else if (propName === 'cross' || propName === 'candle') {
      leftArm.rotation.set(-0.15, 0, 0.08);
      rightArm.rotation.set(-0.85, 0, -0.08);
    } else if (propName === 'censer') {
      leftArm.rotation.set(-0.2, 0, 0.08);
      rightArm.rotation.set(-0.65, 0, -0.05);
    } else {
      // Prayerful hands
      leftArm.rotation.set(-0.45, 0, 0.25);
      rightArm.rotation.set(-0.45, 0, -0.25);
    }
  };

  setProp('none');

  return {
    root,
    upperBody,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    props,
    censerPivot: censerObj.pivot,
    censerTip: censerObj.tip,
    candleFlames,
    setProp,
  };
}

/**
 * Stylized Coptic Orthodox Priest (~1.72m tall, facing local +Z)
 */
export function createPriest(): CharacterRig {
  const root = new THREE.Group();
  const candleFlames: THREE.Mesh[] = [];

  const whiteRobeMat = new THREE.MeshStandardMaterial({ color: 0xfaf7f0, roughness: 0.62 });
  const burnusMat = new THREE.MeshStandardMaterial({
    color: 0x8f1522,
    roughness: 0.55,
    metalness: 0.08,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xe0ab3b,
    roughness: 0.28,
    metalness: 0.78,
  });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe3b184, roughness: 0.7 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x231914, roughness: 0.85 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x1c1714, roughness: 0.6 });
  const waxMat = new THREE.MeshStandardMaterial({ color: 0xfff8e6, roughness: 0.55 });
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xffd25a });

  // Articulated legs
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.09, 0.44, 0);
  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.09, 0.44, 0);

  for (const leg of [leftLeg, rightLeg]) {
    const legMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.4, 10), whiteRobeMat);
    legMesh.position.y = -0.2;
    leg.add(legMesh);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.16), shoeMat);
    shoe.position.set(0, -0.41, 0.025);
    leg.add(shoe);
  }
  root.add(leftLeg, rightLeg);

  // Authentic Black Coptic Orthodox Priest Vestments for Vespers & Matins (الجلابية والفراجية والعمامة السوداء)
  const blackCassockMat = new THREE.MeshStandardMaterial({
    color: 0x151418,
    roughness: 0.78,
  });
  const blackCloakMat = new THREE.MeshStandardMaterial({
    color: 0x1d1c22,
    roughness: 0.68,
    side: THREE.DoubleSide,
  });
  const blackEmamaMat = new THREE.MeshStandardMaterial({
    color: 0x18171c,
    roughness: 0.72,
  });

  const lowerRobe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.27, 0.8, 20),
    blackCassockMat
  );
  lowerRobe.position.y = 0.51;
  lowerRobe.castShadow = true;
  root.add(lowerRobe);

  // Flowing Black Orthodox Priestly Cloak (الفراجية / العباءة السوداء) wrapping back & sides
  const burnusLower = new THREE.Mesh(
    new THREE.CylinderGeometry(0.21, 0.295, 0.78, 20, 1, true, Math.PI * 0.24, Math.PI * 1.52),
    blackCloakMat
  );
  burnusLower.position.y = 0.52;
  burnusLower.castShadow = true;
  root.add(burnusLower);

  // Upper Body
  const upperBody = new THREE.Group();
  upperBody.position.set(0, 0.9, 0);
  root.add(upperBody);

  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.195, 0.48, 18),
    blackCassockMat
  );
  torso.position.y = 0.24;
  torso.castShadow = true;
  upperBody.add(torso);

  // Upper Black Cloak shoulders
  const burnusUpper = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.215, 0.46, 18, 1, true, Math.PI * 0.24, Math.PI * 1.52),
    blackCloakMat
  );
  burnusUpper.position.y = 0.24;
  upperBody.add(burnusUpper);

  // Gold Pectoral Cross on a chain over the black cassock (صليب الصدر الكهنوتي)
  const crossChain = new THREE.Mesh(
    new THREE.TorusGeometry(0.105, 0.008, 8, 20),
    goldMat
  );
  crossChain.rotation.x = Math.PI * 0.42;
  crossChain.position.set(0, 0.43, 0.08);
  upperBody.add(crossChain);

  const frontChestCross = makeMiniCross(0.11, goldMat);
  frontChestCross.position.set(0, 0.26, 0.2);
  upperBody.add(frontChestCross);

  // Head Group with Authentic Black Coptic Orthodox Priest's Emama (العمامة السوداء الكهنوتية)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.62, 0);
  addFriendlyFace(headGroup, skinMat, hairMat, true);

  // Rounded Black Coptic Orthodox Emama
  const emamaCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.165, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.62),
    blackEmamaMat
  );
  emamaCore.position.y = 0.05;
  emamaCore.scale.set(1.04, 1.12, 1.04);
  headGroup.add(emamaCore);

  // Layered black turban wrap folds
  const wrap1 = new THREE.Mesh(new THREE.TorusGeometry(0.148, 0.038, 10, 22), blackEmamaMat);
  wrap1.rotation.x = Math.PI / 2;
  wrap1.position.y = 0.09;
  headGroup.add(wrap1);

  const wrap2 = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.034, 10, 22), blackEmamaMat);
  wrap2.rotation.x = Math.PI / 2;
  wrap2.position.y = 0.145;
  headGroup.add(wrap2);

  // Subtle embroidered Coptic Cross on front of Black Emama
  const emamaCross = makeMiniCross(0.065, goldMat);
  emamaCross.position.set(0, 0.12, 0.176);
  headGroup.add(emamaCross);

  upperBody.add(headGroup);

  // Articulated Arms (Black Orthodox Cassock sleeves)
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.23, 0.43, 0);
  const rightArm = new THREE.Group();
  rightArm.position.set(0.23, 0.43, 0);

  for (const arm of [leftArm, rightArm]) {
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.066, 0.38, 12), blackCassockMat);
    sleeve.position.y = -0.18;
    sleeve.castShadow = true;
    arm.add(sleeve);

    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.067, 0.068, 0.035, 12), goldMat);
    cuff.position.y = -0.35;
    arm.add(cuff);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 10), skinMat);
    hand.position.y = -0.4;
    arm.add(hand);
  }
  upperBody.add(leftArm, rightArm);

  // =========================================================================
  // SWAPPABLE PROPS FOR PRIEST
  // =========================================================================
  const props: Record<string, THREE.Object3D> = {};

  // 1. Hand Cross ('cross')
  const crossProp = makeMiniCross(0.26, goldMat);
  crossProp.position.set(0, -0.4, 0.13);
  crossProp.rotation.x = -0.35;
  rightArm.add(crossProp);
  props['cross'] = crossProp;

  // 2. Swinging Brass Censer ('censer')
  const censerObj = makeHandCenser(goldMat);
  censerObj.group.position.set(0, -0.4, 0.1);
  rightArm.add(censerObj.group);
  props['censer'] = censerObj.group;

  // 3. Triple-Candle Cross ('triple-candle-cross') for Efnoti Nai Nan
  const tripleGroup = new THREE.Group();
  tripleGroup.position.set(0, -0.38, 0.14);
  const tCross = makeMiniCross(0.26, goldMat);
  tCross.position.y = 0.06;
  tripleGroup.add(tCross);

  for (const cx of [-0.065, 0, 0.065]) {
    const c = makeLitCandle(0.24, waxMat, flameMat);
    c.group.position.set(cx, 0.02, 0.035);
    c.group.rotation.z = -cx * 1.4;
    tripleGroup.add(c.group);
    candleFlames.push(c.flame);
  }
  rightArm.add(tripleGroup);
  props['triple-candle-cross'] = tripleGroup;

  // 4. Gospel Book ('gospel' — البشارة) held to chest by Priest after Gospel circuit
  const priestGospelGroup = new THREE.Group();
  priestGospelGroup.position.set(0, 0.26, 0.3);
  const pGospelBook = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.3, 0.065), burnusMat);
  pGospelBook.castShadow = true;
  priestGospelGroup.add(pGospelBook);
  const pGospelBorder = new THREE.Mesh(new THREE.BoxGeometry(0.255, 0.315, 0.045), goldMat);
  priestGospelGroup.add(pGospelBorder);
  const pGospelCross = makeMiniCross(0.16, goldMat);
  pGospelCross.position.set(0, 0, 0.042);
  priestGospelGroup.add(pGospelCross);
  upperBody.add(priestGospelGroup);
  props['gospel'] = priestGospelGroup;

  const setProp = (propName: string) => {
    for (const [key, obj] of Object.entries(props)) {
      obj.visible = key === propName;
    }
    if (propName === 'censer-and-gospel') {
      // Priest holds Censer in Right Hand AND Gospel (البشارة) against chest/Left Hand!
      props['censer'].visible = true;
      props['gospel'].visible = true;
      leftArm.rotation.set(-0.92, 0, 0.28);
      rightArm.rotation.set(-0.78, 0, -0.06);
    } else if (propName === 'gospel') {
      leftArm.rotation.set(-0.95, 0, 0.3);
      rightArm.rotation.set(-0.95, 0, -0.3);
    } else if (propName === 'censer') {
      leftArm.rotation.set(-0.35, 0, 0.12);
      rightArm.rotation.set(-0.78, 0, -0.05);
    } else if (propName === 'triple-candle-cross') {
      leftArm.rotation.set(-0.35, 0, 0.12);
      rightArm.rotation.set(-1.12, 0, -0.06);
    } else if (propName === 'cross') {
      leftArm.rotation.set(-0.25, 0, 0.1);
      rightArm.rotation.set(-0.92, 0, -0.08);
    } else {
      leftArm.rotation.set(-0.3, 0, 0.12);
      rightArm.rotation.set(-0.3, 0, -0.12);
    }
  };

  setProp('cross');

  return {
    root,
    upperBody,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    props,
    censerPivot: censerObj.pivot,
    censerTip: censerObj.tip,
    candleFlames,
    setProp,
  };
}

/**
 * Smaller assistant Candle Deacon flanking the Gospel Lectern
 */
export function createCandleDeacon(): CharacterRig {
  const rig = createDeacon();
  rig.root.scale.setScalar(0.9);
  rig.setProp('candle');
  return rig;
}

export type ChoirDeaconRole = 'book' | 'cymbals' | 'triangle' | 'prayer';

/**
 * Choir Deacon (شماس في خورس الشمامسة) with hymn book, cymbals (الدف), or triangle (التريانتو)
 */
export function createChoirDeacon(role: ChoirDeaconRole, scale = 0.94): CharacterRig {
  const rig = createDeacon();
  rig.root.scale.setScalar(scale);
  rig.setProp('none');

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xe2b144,
    roughness: 0.25,
    metalness: 0.85,
  });
  const bookCoverMat = new THREE.MeshStandardMaterial({
    color: 0x7c1522,
    roughness: 0.55,
  });
  const pageMat = new THREE.MeshStandardMaterial({
    color: 0xfbf5e6,
    roughness: 0.8,
  });

  if (role === 'cymbals') {
    // Brass Cymbals (الدف / الناقوس) held in both hands!
    const leftCymbal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.012, 18),
      goldMat
    );
    leftCymbal.rotation.z = Math.PI / 2;
    leftCymbal.position.set(0.05, -0.37, 0.12);
    rig.leftArm.add(leftCymbal);

    const rightCymbal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.012, 18),
      goldMat
    );
    rightCymbal.rotation.z = Math.PI / 2;
    rightCymbal.position.set(-0.05, -0.37, 0.12);
    rig.rightArm.add(rightCymbal);

    rig.leftArm.rotation.set(-0.78, 0, 0.18);
    rig.rightArm.rotation.set(-0.78, 0, -0.18);
  } else if (role === 'triangle') {
    // Brass Triangle (التريانتو) in left hand + striker rod in right hand
    const triGroup = new THREE.Group();
    const triRing = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.01, 8, 3), goldMat);
    triGroup.add(triRing);
    triGroup.position.set(0.02, -0.4, 0.12);
    rig.leftArm.add(triGroup);

    const striker = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 8), goldMat);
    striker.rotation.z = Math.PI / 3;
    striker.position.set(-0.04, -0.37, 0.12);
    rig.rightArm.add(striker);

    rig.leftArm.rotation.set(-0.82, 0, 0.15);
    rig.rightArm.rotation.set(-0.75, 0, -0.15);
  } else if (role === 'book') {
    // Open Coptic Hymn Book (الأبصلمودية / الخولاجي)
    const bookGroup = new THREE.Group();
    const cover = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.025, 0.18), bookCoverMat);
    const pages = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.022, 0.16), pageMat);
    pages.position.y = 0.014;
    bookGroup.add(cover, pages);
    bookGroup.position.set(0, 0.2, 0.29);
    bookGroup.rotation.x = 0.48;
    rig.upperBody.add(bookGroup);

    rig.leftArm.rotation.set(-0.72, 0, 0.25);
    rig.rightArm.rotation.set(-0.72, 0, -0.25);
  }

  return rig;
}

interface SmokeParticle {
  sprite: THREE.Sprite;
  velocity: THREE.Vector3;
  age: number;
  maxAge: number;
  active: boolean;
}

/**
 * Soft rising incense smoke particle emitter
 */
export class IncenseParticleSystem {
  public readonly group = new THREE.Group();
  private particles: SmokeParticle[] = [];
  private spawnTimer = 0;

  constructor(count = 36) {
    const tex = createSmokeTexture();
    for (let i = 0; i < count; i++) {
      const mat = new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.visible = false;
      this.group.add(sprite);
      this.particles.push({
        sprite,
        velocity: new THREE.Vector3(),
        age: 0,
        maxAge: 2.2,
        active: false,
      });
    }
  }

  public update(dt: number, emitPos: THREE.Vector3 | null) {
    if (emitPos) {
      this.spawnTimer += dt;
      while (this.spawnTimer >= 0.085) {
        this.spawnTimer -= 0.085;
        this.spawn(emitPos);
      }
    }

    for (const p of this.particles) {
      if (!p.active) continue;
      p.age += dt;
      if (p.age >= p.maxAge) {
        p.active = false;
        p.sprite.visible = false;
        continue;
      }

      const t = p.age / p.maxAge;
      p.sprite.position.addScaledVector(p.velocity, dt);
      p.sprite.position.x += Math.sin(p.age * 3.1) * dt * 0.08;
      p.sprite.position.z += Math.cos(p.age * 2.5) * dt * 0.08;

      const scale = 0.16 + t * 0.52;
      p.sprite.scale.set(scale, scale, 1);

      const mat = p.sprite.material as THREE.SpriteMaterial;
      mat.opacity = Math.sin(t * Math.PI) * 0.45;
    }
  }

  private spawn(pos: THREE.Vector3) {
    const p = this.particles.find((item) => !item.active);
    if (!p) return;
    p.active = true;
    p.age = 0;
    p.maxAge = 1.8 + Math.random() * 1.1;
    p.sprite.visible = true;
    p.sprite.position.copy(pos);
    p.sprite.position.x += (Math.random() - 0.5) * 0.06;
    p.sprite.position.z += (Math.random() - 0.5) * 0.06;
    p.velocity.set(
      (Math.random() - 0.5) * 0.1,
      0.42 + Math.random() * 0.22,
      (Math.random() - 0.5) * 0.1
    );
    p.sprite.scale.set(0.15, 0.15, 1);
  }

  public clear() {
    for (const p of this.particles) {
      p.active = false;
      p.sprite.visible = false;
    }
  }
}
