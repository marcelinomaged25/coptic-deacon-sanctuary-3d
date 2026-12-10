import * as THREE from 'three';
import {
  createAltarVeilTexture,
  createApseIconTexture,
  createIconPanelTexture,
  createLabelSprite,
  createMarbleFloorTexture,
  createSanctuaryCarpetTexture,
  createWoodTexture,
} from './textures';

export interface SanctuaryRefs {
  leftCurtain: THREE.Mesh;
  rightCurtain: THREE.Mesh;
  candleFlames: THREE.Mesh[];
  candleLights: THREE.PointLight[];
  compassGroup: THREE.Group;
  pathGuideGroup: THREE.Group;
  chevronMeshes: THREE.Mesh[];
  floorMeshes: THREE.Object3D[];
  deaconRing: THREE.Mesh;
  priestRing: THREE.Mesh;
  targetMarker: THREE.Group;
}

function createCross3D(size: number, material: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const thickness = size * 0.14;
  const vBar = new THREE.Mesh(new THREE.BoxGeometry(thickness, size, thickness), material);
  const hBar = new THREE.Mesh(
    new THREE.BoxGeometry(size * 0.78, thickness, thickness),
    material
  );
  hBar.position.y = size * 0.12;
  g.add(vBar, hBar);

  // Decorative Coptic trefoil tips
  const tipGeo = new THREE.SphereGeometry(thickness * 0.72, 10, 10);
  const tips: [number, number][] = [
    [0, size * 0.5],
    [0, -size * 0.5],
    [-size * 0.39, size * 0.12],
    [size * 0.39, size * 0.12],
  ];
  for (const [tx, ty] of tips) {
    const tip = new THREE.Mesh(tipGeo, material);
    tip.position.set(tx, ty, 0);
    g.add(tip);
  }
  return g;
}

function createCandlestick(
  height: number,
  brassMat: THREE.Material,
  waxMat: THREE.Material,
  flameMat: THREE.Material,
  withPointLight = false
): { group: THREE.Group; flame: THREE.Mesh; light?: THREE.PointLight } {
  const group = new THREE.Group();

  // Base
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 0.08, 16), brassMat);
  base.position.y = 0.04;
  base.castShadow = true;
  group.add(base);

  // Stem
  const stemH = height * 0.62;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.032, stemH, 12), brassMat);
  stem.position.y = 0.08 + stemH / 2;
  stem.castShadow = true;
  group.add(stem);

  // Drip cup
  const cupY = 0.08 + stemH;
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.03, 0.06, 16), brassMat);
  cup.position.y = cupY + 0.03;
  group.add(cup);

  // Wax candle
  const waxH = height * 0.36;
  const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.03, waxH, 12), waxMat);
  wax.position.y = cupY + 0.05 + waxH / 2;
  group.add(wax);

  // Flame
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.09, 10), flameMat);
  flame.position.y = cupY + 0.05 + waxH + 0.045;
  group.add(flame);

  let light: THREE.PointLight | undefined;
  if (withPointLight) {
    light = new THREE.PointLight(0xffb44c, 1.4, 5.5, 1.8);
    light.position.y = flame.position.y + 0.05;
    group.add(light);
  }

  return { group, flame, light };
}

export function buildSanctuary(): { group: THREE.Group; refs: SanctuaryRefs } {
  const group = new THREE.Group();
  const candleFlames: THREE.Mesh[] = [];
  const candleLights: THREE.PointLight[] = [];
  const floorMeshes: THREE.Object3D[] = [];
  const chevronMeshes: THREE.Mesh[] = [];

  // Shared procedural textures & materials
  const marbleTex = createMarbleFloorTexture(6, 5);
  const chorusMarbleTex = createMarbleFloorTexture(6, 3);
  const carpetTex = createSanctuaryCarpetTexture();
  const altarVeilTex = createAltarVeilTexture();
  const apseIconTex = createApseIconTexture();
  const woodTex = createWoodTexture();

  const marbleMat = new THREE.MeshStandardMaterial({
    map: marbleTex,
    roughness: 0.35,
    metalness: 0.05,
  });
  const chorusMarbleMat = new THREE.MeshStandardMaterial({
    map: chorusMarbleTex,
    roughness: 0.4,
    metalness: 0.05,
  });
  const stoneWallMat = new THREE.MeshStandardMaterial({
    color: 0xe6d7be,
    roughness: 0.78,
    metalness: 0.02,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xd9a83e,
    roughness: 0.28,
    metalness: 0.75,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4a438,
    roughness: 0.25,
    metalness: 0.82,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    roughness: 0.55,
    metalness: 0.08,
  });
  const crimsonVelvetMat = new THREE.MeshStandardMaterial({
    color: 0x8e1320,
    roughness: 0.82,
    metalness: 0.05,
  });
  const waxMat = new THREE.MeshStandardMaterial({
    color: 0xfff7e2,
    roughness: 0.6,
  });
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0xffd25a,
  });

  // =========================================================================
  // 1. FLOORS: SANCTUARY PLATFORM (y=0.15) & CHORUS (y=0)
  // =========================================================================
  const sanctuaryPlatform = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.15, 8.8), marbleMat);
  sanctuaryPlatform.position.set(0, 0.075, -0.8);
  sanctuaryPlatform.receiveShadow = true;
  sanctuaryPlatform.name = 'sanctuary-floor';
  group.add(sanctuaryPlatform);
  floorMeshes.push(sanctuaryPlatform);

  // Marble step edge at z = 3.6
  const stepTrim = new THREE.Mesh(
    new THREE.BoxGeometry(10.4, 0.04, 0.16),
    new THREE.MeshStandardMaterial({ color: 0xd6c29f, roughness: 0.35 })
  );
  stepTrim.position.set(0, 0.14, 3.62);
  stepTrim.receiveShadow = true;
  group.add(stepTrim);

  // Chorus floor (z = +3.6 to +8.2)
  const chorusFloor = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.1, 4.6), chorusMarbleMat);
  chorusFloor.position.set(0, -0.05, 5.9);
  chorusFloor.receiveShadow = true;
  chorusFloor.name = 'chorus-floor';
  group.add(chorusFloor);
  floorMeshes.push(chorusFloor);

  // Ornate Red & Gold Sanctuary Carpet
  const sanctuaryCarpet = new THREE.Mesh(
    new THREE.PlaneGeometry(6.8, 6.2),
    new THREE.MeshStandardMaterial({ map: carpetTex, roughness: 0.88 })
  );
  sanctuaryCarpet.rotation.x = -Math.PI / 2;
  sanctuaryCarpet.position.set(0, 0.155, -0.1);
  sanctuaryCarpet.receiveShadow = true;
  group.add(sanctuaryCarpet);

  // Chorus Carpet Runner
  const chorusCarpet = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 3.4),
    new THREE.MeshStandardMaterial({ map: carpetTex, roughness: 0.88 })
  );
  chorusCarpet.rotation.x = -Math.PI / 2;
  chorusCarpet.position.set(0, 0.006, 5.4);
  chorusCarpet.receiveShadow = true;
  group.add(chorusCarpet);

  // =========================================================================
  // 2. ALTAR (المذبح) AT (0, 0.15, 0)
  // =========================================================================
  const altarGroup = new THREE.Group();
  altarGroup.position.set(0, 0.15, 0);

  const veilSideMat = new THREE.MeshStandardMaterial({
    map: altarVeilTex,
    roughness: 0.55,
    metalness: 0.06,
  });
  const veilTopMat = new THREE.MeshStandardMaterial({
    color: 0xfbf7ee,
    roughness: 0.5,
  });

  const altarCube = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.15, 1.35), [
    veilSideMat,
    veilSideMat,
    veilTopMat,
    veilTopMat,
    veilSideMat,
    veilSideMat,
  ]);
  altarCube.position.y = 0.575;
  altarCube.castShadow = true;
  altarCube.receiveShadow = true;
  altarGroup.add(altarCube);

  // Wooden Altar Board (اللوح المقدس)
  const altarBoard = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.025, 0.56), woodMat);
  altarBoard.position.set(0, 1.162, 0.08);
  altarGroup.add(altarBoard);

  // Kursi (كرسي الكأس - Chalice Ark)
  const kursi = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, 0.28), woodMat);
  kursi.position.set(0, 1.29, 0.05);
  kursi.castShadow = true;
  altarGroup.add(kursi);

  const kursiTrim = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.03, 0.3), goldMat);
  kursiTrim.position.set(0, 1.425, 0.05);
  altarGroup.add(kursiTrim);

  // Standing Altar Cross
  const altarCrossBase = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.06, 12), goldMat);
  altarCrossBase.position.set(0, 1.18, -0.32);
  altarGroup.add(altarCrossBase);
  const altarCross = createCross3D(0.34, goldMat);
  altarCross.position.set(0, 1.38, -0.32);
  altarGroup.add(altarCross);

  // Gospel Book (البشارة) wrapped in red/gold cloth
  const gospelBook = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.07, 0.32), crimsonVelvetMat);
  gospelBook.position.set(0.34, 1.19, 0.28);
  gospelBook.rotation.y = -0.18;
  altarGroup.add(gospelBook);
  const gospelCross = createCross3D(0.14, goldMat);
  gospelCross.rotation.x = -Math.PI / 2;
  gospelCross.position.set(0.34, 1.23, 0.28);
  altarGroup.add(gospelCross);

  // Two Ornate Brass Candlesticks (North & South of Altar)
  for (const xSide of [-0.52, 0.52]) {
    const cs = createCandlestick(0.54, brassMat, waxMat, flameMat, true);
    cs.group.position.set(xSide, 1.15, -0.36);
    altarGroup.add(cs.group);
    candleFlames.push(cs.flame);
    if (cs.light) candleLights.push(cs.light);
  }

  group.add(altarGroup);

  // =========================================================================
  // 3. CIBORIUM / DOME (القبة) OVER ALTAR
  // Columns at (±0.95, ±0.95) -> distance 1.34m, completely inside R=2.05m circuit
  // =========================================================================
  const ciboriumGroup = new THREE.Group();
  const colPositions: [number, number][] = [
    [-0.95, -0.95],
    [0.95, -0.95],
    [-0.95, 0.95],
    [0.95, 0.95],
  ];

  const colMarbleMat = new THREE.MeshStandardMaterial({
    color: 0xf0e4cf,
    roughness: 0.35,
    metalness: 0.06,
  });

  for (const [cx, cz] of colPositions) {
    // Base plinth
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.26), colMarbleMat);
    plinth.position.set(cx, 0.15 + 0.08, cz);
    plinth.castShadow = true;
    ciboriumGroup.add(plinth);

    // Shaft
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 3.1, 16), colMarbleMat);
    shaft.position.set(cx, 0.15 + 0.16 + 1.55, cz);
    shaft.castShadow = true;
    ciboriumGroup.add(shaft);

    // Gold capital
    const capital = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.09, 0.18, 16), goldMat);
    capital.position.set(cx, 3.45, cz);
    ciboriumGroup.add(capital);
  }

  // Architrave beams connecting the 4 columns at y = 3.55
  const beamGeoX = new THREE.BoxGeometry(2.14, 0.16, 0.18);
  const beamGeoZ = new THREE.BoxGeometry(0.18, 0.16, 2.14);
  for (const sign of [-1, 1]) {
    const bx = new THREE.Mesh(beamGeoX, goldMat);
    bx.position.set(0, 3.58, sign * 0.95);
    ciboriumGroup.add(bx);

    const bz = new THREE.Mesh(beamGeoZ, goldMat);
    bz.position.set(sign * 0.95, 3.58, 0);
    ciboriumGroup.add(bz);
  }

  // Drum & Golden Dome (y = 3.65 to 5.0)
  const domeDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(1.12, 1.18, 0.32, 24),
    new THREE.MeshStandardMaterial({ color: 0xe6d3b1, roughness: 0.5 })
  );
  domeDrum.position.set(0, 3.78, 0);
  ciboriumGroup.add(domeDrum);

  const domeShell = new THREE.Mesh(
    new THREE.SphereGeometry(1.12, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({
      color: 0xdca737,
      roughness: 0.3,
      metalness: 0.65,
    })
  );
  domeShell.position.set(0, 3.92, 0);
  domeShell.castShadow = true;
  ciboriumGroup.add(domeShell);

  const domeCross = createCross3D(0.46, goldMat);
  domeCross.position.set(0, 5.26, 0);
  ciboriumGroup.add(domeCross);

  group.add(ciboriumGroup);

  // =========================================================================
  // 4. EASTERN APSE (حضن الأب) & SYNTHRONON STEPS (درجات الهيكل)
  // =========================================================================
  const apseGroup = new THREE.Group();

  // Outer curved apse stone wall (semi-cylinder behind altar)
  const apseRadius = 4.35;
  const apseWall = new THREE.Mesh(
    new THREE.CylinderGeometry(
      apseRadius,
      apseRadius,
      4.4,
      36,
      1,
      true,
      Math.PI * 0.5,
      Math.PI
    ),
    new THREE.MeshStandardMaterial({
      color: 0xdecbb0,
      roughness: 0.72,
      side: THREE.DoubleSide,
    })
  );
  apseWall.position.set(0, 2.35, -1.0);
  apseGroup.add(apseWall);

  // Inner Golden Pantocrator / Cross Icon curved panel facing +Z (West)
  const apseIconPanel = new THREE.Mesh(
    new THREE.CylinderGeometry(
      apseRadius - 0.08,
      apseRadius - 0.08,
      2.85,
      32,
      1,
      true,
      Math.PI * 0.68,
      Math.PI * 0.64
    ),
    new THREE.MeshStandardMaterial({
      map: apseIconTex,
      roughness: 0.42,
      metalness: 0.18,
      side: THREE.BackSide,
    })
  );
  apseIconPanel.position.set(0, 2.65, -1.0);
  apseGroup.add(apseIconPanel);

  // Gold arch trim around top of apse
  const apseCrown = new THREE.Mesh(
    new THREE.TorusGeometry(apseRadius - 0.05, 0.09, 10, 32, Math.PI),
    goldMat
  );
  apseCrown.rotation.x = Math.PI / 2;
  apseCrown.rotation.z = Math.PI;
  apseCrown.position.set(0, 4.5, -1.0);
  apseGroup.add(apseCrown);

  // 5 Semi-Circular Synthronon Steps (درجات الهيكل) curving in the East (-Z)
  // Placed from r = 2.85 to r = 4.15 centered at z = -0.8 so they stay clear of R = 2.05 circuit
  const stepMat = new THREE.MeshStandardMaterial({
    color: 0xe8dac2,
    roughness: 0.55,
  });
  for (let i = 0; i < 5; i++) {
    const innerR = 2.85 + i * 0.26;
    const outerR = innerR + 0.28;
    const stepH = (i + 1) * 0.18;

    const shape = new THREE.Shape();
    // Arc in XY (will rotate -PI/2 on X so +Y becomes -Z, i.e., East)
    shape.absarc(0, 0, outerR, 0.14, Math.PI - 0.14, false);
    shape.absarc(0, 0, innerR, Math.PI - 0.14, 0.14, true);
    shape.closePath();

    const extrude = new THREE.ExtrudeGeometry(shape, {
      depth: stepH,
      bevelEnabled: false,
      curveSegments: 24,
    });
    const stepMesh = new THREE.Mesh(extrude, stepMat);
    stepMesh.rotation.x = -Math.PI / 2;
    stepMesh.position.set(0, 0.15, -0.95);
    stepMesh.receiveShadow = true;
    apseGroup.add(stepMesh);
  }

  group.add(apseGroup);

  // Subtle Low Side Walls (North x=-5.2, South x=+5.2) kept low for clear overview sightlines
  for (const side of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.2, 8.8), stoneWallMat);
    wall.position.set(side * 5.2, 1.1, -0.8);
    wall.receiveShadow = true;
    group.add(wall);

    const wallTrim = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 8.85), goldMat);
    wallTrim.position.set(side * 5.2, 2.22, -0.8);
    group.add(wallTrim);
  }

  // =========================================================================
  // 5. ICONOSTASIS (حجاب الهيكل) AT z = +3.6
  // =========================================================================
  const iconostasisGroup = new THREE.Group();
  iconostasisGroup.position.set(0, 0, 3.6);

  const wallHeight = 2.55;
  const wallDepth = 0.24;

  // Solid wood segments between the 3 doors:
  // North Door: x = -3.75..-2.65 | Royal Door: x = -0.85..+0.85 | South Door: x = +2.65..+3.75
  const segments: { x1: number; x2: number; icon?: 'christ' | 'virgin' | 'archangel' | 'saint' }[] =
    [
      { x1: -5.2, x2: -3.75, icon: 'archangel' },
      { x1: -2.65, x2: -0.85, icon: 'virgin' },
      { x1: 0.85, x2: 2.65, icon: 'christ' },
      { x1: 3.75, x2: 5.2, icon: 'saint' },
    ];

  for (const seg of segments) {
    const w = seg.x2 - seg.x1;
    const cx = (seg.x1 + seg.x2) / 2;
    const panel = new THREE.Mesh(new THREE.BoxGeometry(w, wallHeight, wallDepth), woodMat);
    panel.position.set(cx, wallHeight / 2, 0);
    panel.castShadow = true;
    panel.receiveShadow = true;
    iconostasisGroup.add(panel);

    // Framed Coptic Icon on the West (Chorus-facing) side
    if (seg.icon) {
      const iconW = Math.min(w - 0.34, 1.15);
      const iconH = 1.48;
      const iconMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(iconW, iconH),
        new THREE.MeshStandardMaterial({
          map: createIconPanelTexture(seg.icon),
          roughness: 0.38,
          metalness: 0.2,
        })
      );
      iconMesh.position.set(cx, 1.42, wallDepth / 2 + 0.015);
      iconostasisGroup.add(iconMesh);
    }
  }

  // Upper carved cornice beam across entire iconostasis (y = 2.55..3.0)
  const upperBeam = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.42, 0.3), woodMat);
  upperBeam.position.set(0, 2.76, 0);
  upperBeam.castShadow = true;
  iconostasisGroup.add(upperBeam);

  // Gold molding along top & bottom of upper beam
  const topTrim = new THREE.Mesh(new THREE.BoxGeometry(10.45, 0.06, 0.34), goldMat);
  topTrim.position.set(0, 2.98, 0);
  iconostasisGroup.add(topTrim);

  // Small Apostles/Saints icon medallions along the upper beam
  const upperIcons: ('christ' | 'virgin' | 'archangel' | 'saint')[] = [
    'saint',
    'archangel',
    'virgin',
    'christ',
    'saint',
    'archangel',
    'saint',
  ];
  for (let i = 0; i < upperIcons.length; i++) {
    const ix = -4.2 + i * 1.4;
    const smallIcon = new THREE.Mesh(
      new THREE.PlaneGeometry(0.32, 0.34),
      new THREE.MeshStandardMaterial({
        map: createIconPanelTexture(upperIcons[i]),
        roughness: 0.4,
      })
    );
    smallIcon.position.set(ix, 2.76, 0.16);
    iconostasisGroup.add(smallIcon);
  }

  // Tall Crowned Golden Coptic Cross above the Royal Door
  const iconostasisCross = createCross3D(0.82, goldMat);
  iconostasisCross.position.set(0, 3.45, 0);
  iconostasisGroup.add(iconostasisCross);

  // Gold door frames for Royal, North & South Doors
  const doorFrames = [
    { x: 0, w: 1.7, h: 2.55 },
    { x: -3.2, w: 1.1, h: 2.35 },
    { x: 3.2, w: 1.1, h: 2.35 },
  ];
  for (const df of doorFrames) {
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(df.w + 0.12, 0.08, 0.28), goldMat);
    lintel.position.set(df.x, df.h, 0);
    iconostasisGroup.add(lintel);
  }

  // Animated Royal Door Curtains (ستر الهيكل)
  const curtainMat = new THREE.MeshStandardMaterial({
    color: 0x9b1122,
    roughness: 0.78,
    metalness: 0.08,
    side: THREE.DoubleSide,
  });
  const curtainGeo = new THREE.BoxGeometry(0.86, 2.42, 0.05);

  const leftCurtain = new THREE.Mesh(curtainGeo, curtainMat);
  leftCurtain.position.set(-0.43, 1.31, -0.02);
  leftCurtain.castShadow = true;
  // Gold hem strip on curtain
  const leftGoldHem = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.1, 0.06), goldMat);
  leftGoldHem.position.y = -1.12;
  leftCurtain.add(leftGoldHem);

  const rightCurtain = new THREE.Mesh(curtainGeo, curtainMat);
  rightCurtain.position.set(0.43, 1.31, -0.02);
  rightCurtain.castShadow = true;
  const rightGoldHem = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.1, 0.06), goldMat);
  rightGoldHem.position.y = -1.12;
  rightCurtain.add(rightGoldHem);

  iconostasisGroup.add(leftCurtain, rightCurtain);
  group.add(iconostasisGroup);

  // =========================================================================
  // 6. CHORUS (خورس الشمامسة): TWO SIDE LECTERNS (المنجليتان: قبطي وعربي)
  //    Center in front of the Royal Door is completely OPEN & unobstructed!
  // =========================================================================
  function createLectern(xPos: number, zPos: number, yawAngle: number) {
    const lGroup = new THREE.Group();
    lGroup.position.set(xPos, 0, zPos);
    lGroup.rotation.y = yawAngle;

    const lBase = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.12, 0.48), woodMat);
    lBase.position.y = 0.06;
    lBase.castShadow = true;
    lGroup.add(lBase);

    const lStand = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.05, 0.34), woodMat);
    lStand.position.y = 0.62;
    lStand.castShadow = true;
    lGroup.add(lStand);

    const lDesk = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.06, 0.5), woodMat);
    lDesk.position.set(0, 1.18, 0.02);
    lDesk.rotation.x = 0.32;
    lDesk.castShadow = true;
    lGroup.add(lDesk);

    const lDrape = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.42, 0.04), crimsonVelvetMat);
    lDrape.position.set(0, 0.96, -0.22);
    lGroup.add(lDrape);

    const lDrapeCross = createCross3D(0.18, goldMat);
    lDrapeCross.position.set(0, 0.96, -0.25);
    lGroup.add(lDrapeCross);

    const bLeft = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.03, 0.34),
      new THREE.MeshStandardMaterial({ color: 0xfbf8ef, roughness: 0.7 })
    );
    bLeft.position.set(-0.14, 1.24, 0.03);
    bLeft.rotation.set(0.32, 0, -0.08);
    lGroup.add(bLeft);

    const bRight = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.03, 0.34),
      new THREE.MeshStandardMaterial({ color: 0xfbf8ef, roughness: 0.7 })
    );
    bRight.position.set(0.14, 1.24, 0.03);
    bRight.rotation.set(0.32, 0, 0.08);
    lGroup.add(bRight);

    return lGroup;
  }

  // North (بحري) Coptic Lectern — angled slightly toward East/Center
  const copticLectern = createLectern(-2.45, 5.55, 0.22);
  group.add(copticLectern);

  // South (قبلي) Arabic Lectern — rotated ~180° so drape faces WEST (الشعب) and reader looks WEST toward the congregation!
  const arabicLectern = createLectern(2.45, 5.55, Math.PI - 0.14);
  group.add(arabicLectern);

  // Two tall brass floor candlesticks flanking the outer sides of the two Lecterns
  for (const xSide of [-3.2, 3.2]) {
    const floorCandle = createCandlestick(1.28, brassMat, waxMat, flameMat, false);
    floorCandle.group.position.set(xSide, 0, 5.55);
    group.add(floorCandle.group);
    candleFlames.push(floorCandle.flame);
  }

  // Ornate wooden Choir Railings (حاجز خورس الشمامسة) framing the North & South Choirs
  // while leaving the center aisle (x = -1.55 .. +1.55) 100% OPEN!
  for (const side of [-1, 1]) {
    const railGroup = new THREE.Group();
    const innerX = side * 1.68;
    const outerX = side * 4.55;
    const railZ = 7.35;

    // Back wooden rail behind each choir
    const backRail = new THREE.Mesh(
      new THREE.BoxGeometry(Math.abs(outerX - innerX), 0.78, 0.08),
      woodMat
    );
    backRail.position.set((innerX + outerX) / 2, 0.39, railZ);
    backRail.castShadow = true;
    railGroup.add(backRail);

    const backTopTrim = new THREE.Mesh(
      new THREE.BoxGeometry(Math.abs(outerX - innerX) + 0.06, 0.05, 0.11),
      goldMat
    );
    backTopTrim.position.set((innerX + outerX) / 2, 0.8, railZ);
    railGroup.add(backTopTrim);

    // Corner decorative posts
    for (const px of [innerX, outerX]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.92, 0.11), woodMat);
      post.position.set(px, 0.46, railZ);
      railGroup.add(post);

      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), goldMat);
      finial.position.set(px, 0.96, railZ);
      railGroup.add(finial);
    }

    // Subtle crimson choir carpet strip under each choir
    const choirMat = new THREE.Mesh(
      new THREE.PlaneGeometry(2.85, 2.75),
      new THREE.MeshStandardMaterial({ color: 0x5c111b, roughness: 0.88 })
    );
    choirMat.rotation.x = -Math.PI / 2;
    choirMat.position.set(side * 3.1, 0.006, 5.8);
    railGroup.add(choirMat);

    group.add(railGroup);
  }

  // =========================================================================
  // 7. VISUAL TEACHING AIDS: CCW PATH GUIDE RING + CHEVRONS
  // =========================================================================
  const pathGuideGroup = new THREE.Group();
  const circuitRadius = 2.05;

  const pathRing = new THREE.Mesh(
    new THREE.RingGeometry(circuitRadius - 0.07, circuitRadius + 0.07, 64),
    new THREE.MeshBasicMaterial({
      color: 0xf5cb5c,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
    })
  );
  pathRing.rotation.x = -Math.PI / 2;
  pathRing.position.y = 0.165;
  pathGuideGroup.add(pathRing);

  // 8 directional chevron arrows pointing CCW: West(0,+R) -> South(+R,0) -> East(0,-R) -> North(-R,0)
  const chevronShape = new THREE.Shape();
  chevronShape.moveTo(0, 0.16);
  chevronShape.lineTo(0.14, -0.1);
  chevronShape.lineTo(0, -0.02);
  chevronShape.lineTo(-0.14, -0.1);
  chevronShape.closePath();
  const chevronGeo = new THREE.ShapeGeometry(chevronShape);

  for (let i = 0; i < 8; i++) {
    const theta = (i / 8) * Math.PI * 2;
    const cx = circuitRadius * Math.sin(theta);
    const cz = circuitRadius * Math.cos(theta);
    // Tangent for increasing theta: dx/dtheta = cos(theta), dz/dtheta = -sin(theta)
    const tx = Math.cos(theta);
    const tz = -Math.sin(theta);

    const chevronMat = new THREE.MeshBasicMaterial({
      color: 0xffe07d,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
    });
    const chevron = new THREE.Mesh(chevronGeo, chevronMat);
    chevron.rotation.x = -Math.PI / 2;
    // After rotation.x = -PI/2, local +Y maps to world -Z.
    // To align local +Y with world (tx, tz), rotate around Z by atan2(-tx, -tz)
    chevron.rotation.z = Math.atan2(-tx, -tz);
    chevron.position.set(cx, 0.172, cz);
    pathGuideGroup.add(chevron);
    chevronMeshes.push(chevron);
  }
  group.add(pathGuideGroup);

  // =========================================================================
  // 8. FLOATING COMPASS & LANDMARK LABELS
  // =========================================================================
  const compassGroup = new THREE.Group();

  const labels: { ar: string; sub?: string; pos: [number, number, number]; color: string; scale: number }[] = [
    { ar: 'الشرق • حضن الأب', sub: 'EAST (APSE)', pos: [0, 3.65, -4.45], color: '#f5cb5c', scale: 0.88 },
    { ar: 'الغرب • الباب الملوكي', sub: 'WEST (ROYAL DOOR)', pos: [0, 3.35, 3.95], color: '#f5cb5c', scale: 0.82 },
    { ar: 'بحري • شمال', sub: 'NORTH', pos: [-4.35, 2.15, 0], color: '#60a5fa', scale: 0.78 },
    { ar: 'قبلي • جنوب', sub: 'SOUTH', pos: [4.35, 2.15, 0], color: '#fb923c', scale: 0.78 },
    { ar: 'المذبح', pos: [0, 2.05, 0], color: '#fde68a', scale: 0.62 },
    { ar: 'المنجلية القبطية', pos: [-2.45, 1.85, 5.55], color: '#93c5fd', scale: 0.58 },
    { ar: 'المنجلية العربية', pos: [2.45, 1.85, 5.55], color: '#fca5a5', scale: 0.58 },
    { ar: 'خورس الشمامسة (بحري)', pos: [-3.45, 2.15, 6.75], color: '#93c5fd', scale: 0.62 },
    { ar: 'خورس الشمامسة (قبلي)', pos: [3.45, 2.15, 6.75], color: '#fdba74', scale: 0.62 },
    { ar: 'الباب البحري', pos: [-3.2, 2.75, 3.65], color: '#93c5fd', scale: 0.6 },
    { ar: 'الباب القبلي', pos: [3.2, 2.75, 3.65], color: '#fdba74', scale: 0.6 },
  ];

  for (const lbl of labels) {
    const sprite = createLabelSprite(lbl.ar, lbl.sub, lbl.color, lbl.scale);
    sprite.position.set(lbl.pos[0], lbl.pos[1], lbl.pos[2]);
    compassGroup.add(sprite);
  }
  group.add(compassGroup);

  // =========================================================================
  // 9. PULSING CHARACTER INDICATOR RINGS & FREE-MOVE TARGET MARKER
  // =========================================================================
  const deaconRing = new THREE.Mesh(
    new THREE.RingGeometry(0.32, 0.44, 32),
    new THREE.MeshBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.82,
      side: THREE.DoubleSide,
    })
  );
  deaconRing.rotation.x = -Math.PI / 2;
  deaconRing.position.set(0, 0.02, 0);
  group.add(deaconRing);

  const priestRing = new THREE.Mesh(
    new THREE.RingGeometry(0.34, 0.46, 32),
    new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
    })
  );
  priestRing.rotation.x = -Math.PI / 2;
  priestRing.position.set(0, 0.02, 0);
  group.add(priestRing);

  const targetMarker = new THREE.Group();
  const targetOuter = new THREE.Mesh(
    new THREE.RingGeometry(0.24, 0.34, 28),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
    })
  );
  targetOuter.rotation.x = -Math.PI / 2;
  const targetInner = new THREE.Mesh(
    new THREE.CircleGeometry(0.1, 20),
    new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
    })
  );
  targetInner.rotation.x = -Math.PI / 2;
  targetMarker.add(targetOuter, targetInner);
  targetMarker.visible = false;
  group.add(targetMarker);

  return {
    group,
    refs: {
      leftCurtain,
      rightCurtain,
      candleFlames,
      candleLights,
      compassGroup,
      pathGuideGroup,
      chevronMeshes,
      floorMeshes,
      deaconRing,
      priestRing,
      targetMarker,
    },
  };
}
