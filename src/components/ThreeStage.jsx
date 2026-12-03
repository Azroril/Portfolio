import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

function createCardTexture(skill, isActive) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');

  // Deep translucent glass card base
  ctx.clearRect(0, 0, 512, 640);
  const grad = ctx.createLinearGradient(0, 0, 512, 640);
  grad.addColorStop(0, isActive ? 'rgba(28, 36, 74, 0.92)' : 'rgba(14, 20, 44, 0.84)');
  grad.addColorStop(1, 'rgba(6, 9, 24, 0.92)');

  const r = 34;
  ctx.beginPath();
  ctx.moveTo(r, 0);
  ctx.lineTo(512 - r, 0);
  ctx.quadraticCurveTo(512, 0, 512, r);
  ctx.lineTo(512, 640 - r);
  ctx.quadraticCurveTo(512, 640, 512 - r, 640);
  ctx.lineTo(r, 640);
  ctx.quadraticCurveTo(0, 640, 0, 640 - r);
  ctx.lineTo(0, r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  // Accent radial glow inside card
  const glow = ctx.createRadialGradient(256, 180, 10, 256, 220, 290);
  glow.addColorStop(0, `${skill.accent}${isActive ? '55' : '28'}`);
  glow.addColorStop(1, 'rgba(6, 9, 24, 0)');
  ctx.fillStyle = glow;
  ctx.fill();

  // Outer frosted rim
  ctx.lineWidth = isActive ? 5 : 2.5;
  ctx.strokeStyle = isActive ? skill.accent : 'rgba(255, 255, 255, 0.22)';
  ctx.stroke();

  // Top header row: index + accent pill
  ctx.fillStyle = skill.accent;
  ctx.font = '700 34px Urbanist, sans-serif';
  ctx.fillText(skill.num, 44, 76);

  ctx.beginPath();
  ctx.arc(444, 62, 11, 0, Math.PI * 2);
  ctx.fillStyle = skill.accent;
  ctx.fill();

  // Center geometric badge ring (lifted slightly on active card to make room for title & info)
  const iconCenterY = isActive ? 225 : 320;
  ctx.save();
  ctx.translate(256, iconCenterY);
  ctx.beginPath();
  ctx.arc(0, 0, isActive ? 84 : 106, 0, Math.PI * 2);
  ctx.strokeStyle = `${skill.accent}${isActive ? '99' : '70'}`;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, isActive ? 64 : 80, 0, Math.PI * 2);
  ctx.fillStyle = `${skill.accent}${isActive ? '34' : '24'}`;
  ctx.fill();

  // Crisp icon vector strokes
  ctx.strokeStyle = '#eef2ff';
  ctx.lineWidth = 5.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const iconScale = isActive ? 0.98 : 1.22;
  ctx.scale(iconScale, iconScale);
  ctx.beginPath();
  if (skill.glyph === 'web') {
    ctx.rect(-32, -26, 64, 52);
    ctx.moveTo(-32, -10);
    ctx.lineTo(32, -10);
    ctx.moveTo(-6, -10);
    ctx.lineTo(-6, 26);
  } else if (skill.glyph === 'code') {
    ctx.moveTo(-16, -18);
    ctx.lineTo(-34, 0);
    ctx.lineTo(-16, 18);
    ctx.moveTo(16, -18);
    ctx.lineTo(34, 0);
    ctx.lineTo(16, 18);
    ctx.moveTo(8, -24);
    ctx.lineTo(-8, 24);
  } else if (skill.glyph === 'git') {
    ctx.moveTo(-16, -24);
    ctx.lineTo(-16, 24);
    ctx.moveTo(-16, 6);
    ctx.bezierCurveTo(-16, -8, 18, -2, 18, -18);
    ctx.arc(-16, -24, 6, 0, Math.PI * 2);
  } else if (skill.glyph === 'server') {
    ctx.rect(-30, -28, 60, 20);
    ctx.rect(-30, 8, 60, 20);
    ctx.moveTo(-2, -8);
    ctx.lineTo(-2, 8);
  } else if (skill.glyph === 'terminal') {
    ctx.rect(-32, -24, 64, 48);
    ctx.moveTo(-18, -8);
    ctx.lineTo(-4, 2);
    ctx.lineTo(-18, 12);
    ctx.moveTo(4, 12);
    ctx.lineTo(20, 12);
  } else if (skill.glyph === 'network') {
    ctx.moveTo(0, -22);
    ctx.lineTo(0, 2);
    ctx.lineTo(-24, 20);
    ctx.moveTo(0, 2);
    ctx.lineTo(24, 20);
    ctx.arc(0, -24, 7, 0, Math.PI * 2);
  } else if (skill.glyph === 'shield') {
    ctx.moveTo(0, -30);
    ctx.lineTo(28, -18);
    ctx.lineTo(28, 4);
    ctx.quadraticCurveTo(28, 24, 0, 32);
    ctx.quadraticCurveTo(-28, 24, -28, 4);
    ctx.lineTo(-28, -18);
    ctx.closePath();
  } else if (skill.glyph === 'layers') {
    ctx.moveTo(0, -28);
    ctx.lineTo(30, -14);
    ctx.lineTo(0, 0);
    ctx.lineTo(-30, -14);
    ctx.closePath();
    ctx.moveTo(-30, 2);
    ctx.lineTo(0, 16);
    ctx.lineTo(30, 2);
    ctx.moveTo(-30, 16);
    ctx.lineTo(0, 30);
    ctx.lineTo(30, 16);
  } else {
    ctx.arc(0, 0, 28, 0, Math.PI * 2);
    ctx.moveTo(10, -10);
    ctx.lineTo(4, 4);
    ctx.lineTo(-10, 10);
    ctx.lineTo(-4, -4);
    ctx.closePath();
  }
  ctx.stroke();
  ctx.restore();

  // Render skill name + short info right inside the 3D glass card ONLY when hovered/clicked
  if (isActive) {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f4f6ff';
    ctx.font = '700 34px Urbanist, sans-serif';

    const words = skill.name.split(' ');
    const lines = [];
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > 420) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);

    const startY = lines.length > 1 ? 395 : 418;
    lines.forEach((line, idx) => {
      ctx.fillText(line, 256, startY + idx * 42);
    });

    ctx.fillStyle = skill.accent;
    ctx.font = '600 22px Urbanist, sans-serif';
    ctx.fillText(skill.metaLeftValue, 256, startY + lines.length * 42 + 18);

    ctx.fillStyle = 'rgba(218, 226, 255, 0.72)';
    ctx.font = '500 20px Urbanist, sans-serif';
    ctx.fillText(skill.shortTag, 256, 580);
    ctx.textAlign = 'left';
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function buildStylizedHand() {
  const handGroup = new THREE.Group();

  const shellMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#131b38'),
    metalness: 0.45,
    roughness: 0.24,
    clearcoat: 0.9,
    clearcoatRoughness: 0.16,
    iridescence: 0.45,
    iridescenceIOR: 1.35,
  });

  const jointMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#9fb7ff'),
    emissive: new THREE.Color('#4d7cff'),
    emissiveIntensity: 0.55,
    metalness: 0.7,
    roughness: 0.2,
  });

  // Forearm / wrist column rising from dark
  const wristGeo = new THREE.CylinderGeometry(0.42, 0.54, 2.8, 32);
  const wrist = new THREE.Mesh(wristGeo, shellMat);
  wrist.position.set(0, -1.9, 0);
  handGroup.add(wrist);

  const cuffGeo = new THREE.TorusGeometry(0.44, 0.028, 16, 48);
  const cuff = new THREE.Mesh(cuffGeo, jointMat);
  cuff.rotation.x = Math.PI / 2;
  cuff.position.set(0, -0.68, 0);
  handGroup.add(cuff);

  // Sculpted palm (flattened capsule/box hybrid)
  const palmGeo = new THREE.CapsuleGeometry(0.56, 0.56, 16, 32);
  const palm = new THREE.Mesh(palmGeo, shellMat);
  palm.scale.set(1.18, 1.02, 0.48);
  palm.position.set(0, 0.05, 0);
  handGroup.add(palm);

  const fingerSpecs = [
    { name: 'index', x: -0.44, y: 0.62, z: 0.02, tiltZ: 0.12, curl: 0.18, scale: 0.95 },
    { name: 'middle', x: -0.15, y: 0.69, z: 0.03, tiltZ: 0.03, curl: 0.15, scale: 1.05 },
    { name: 'ring', x: 0.15, y: 0.65, z: 0.02, tiltZ: -0.05, curl: 0.2, scale: 0.96 },
    { name: 'pinky', x: 0.43, y: 0.54, z: 0.0, tiltZ: -0.15, curl: 0.26, scale: 0.78 },
  ];

  const fingerRefs = [];

  fingerSpecs.forEach((spec) => {
    const fRoot = new THREE.Group();
    fRoot.position.set(spec.x, spec.y, spec.z);
    fRoot.rotation.z = spec.tiltZ;

    const segLengths = [0.46 * spec.scale, 0.36 * spec.scale, 0.28 * spec.scale];
    const segRadii = [0.105 * spec.scale, 0.092 * spec.scale, 0.078 * spec.scale];

    let parent = fRoot;
    const pivots = [];

    segLengths.forEach((len, idx) => {
      const joint = new THREE.Mesh(new THREE.SphereGeometry(segRadii[idx] * 0.95, 18, 18), jointMat);
      parent.add(joint);

      const segGroup = new THREE.Group();
      segGroup.rotation.x = spec.curl * (idx + 1) * 0.65;
      parent.add(segGroup);
      pivots.push(segGroup);

      const bone = new THREE.Mesh(new THREE.CapsuleGeometry(segRadii[idx], len, 10, 20), shellMat);
      bone.position.y = len * 0.5 + 0.05;
      segGroup.add(bone);

      const nextAnchor = new THREE.Group();
      nextAnchor.position.y = len + 0.09;
      segGroup.add(nextAnchor);
      parent = nextAnchor;
    });

    handGroup.add(fRoot);
    fingerRefs.push({ root: fRoot, pivots, baseCurl: spec.curl });
  });

  // Thumb
  const thumbRoot = new THREE.Group();
  thumbRoot.position.set(-0.62, -0.18, 0.12);
  thumbRoot.rotation.set(0.18, 0.3, 0.72);

  const thumbSeg1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.42, 10, 20), shellMat);
  thumbSeg1.position.y = 0.25;
  thumbRoot.add(thumbSeg1);

  const thumbJoint = new THREE.Mesh(new THREE.SphereGeometry(0.105, 18, 18), jointMat);
  thumbJoint.position.y = 0.52;
  thumbRoot.add(thumbJoint);

  const thumbTipPivot = new THREE.Group();
  thumbTipPivot.position.y = 0.52;
  thumbTipPivot.rotation.set(0.32, 0, -0.25);
  const thumbSeg2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.34, 10, 20), shellMat);
  thumbSeg2.position.y = 0.22;
  thumbTipPivot.add(thumbSeg2);
  thumbRoot.add(thumbTipPivot);

  handGroup.add(thumbRoot);

  // Subtle fingertip halo above the hand
  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.012, 12, 64),
    new THREE.MeshBasicMaterial({ color: '#b77bff', transparent: true, opacity: 0.32 })
  );
  halo.rotation.x = Math.PI / 2.2;
  halo.position.set(0, 1.35, 0);
  handGroup.add(halo);

  return { handGroup, fingerRefs, jointMat, halo };
}

export function ThreeStage({
  skills,
  activeChapter,
  activeSkillIndex,
  activeAccent,
}) {
  const canvasRef = useRef(null);
  const stateRef = useRef({
    activeChapter,
    activeSkillIndex,
    activeAccent,
  });

  useEffect(() => {
    stateRef.current = { activeChapter, activeSkillIndex, activeAccent };
  }, [activeChapter, activeSkillIndex, activeAccent]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0.4, 7.4);

    // Lighting
    const ambient = new THREE.AmbientLight('#8fa6ff', 0.65);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight('#eef4ff', 2.0);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight('#b77bff', 7.5, 16, 1.6);
    rimLight.position.set(-3.2, 2.2, 2.5);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight('#3cc8ff', 4.5, 14, 1.8);
    fillLight.position.set(3.4, -1.2, 2.8);
    scene.add(fillLight);

    // Master stage pivot
    const stagePivot = new THREE.Group();
    scene.add(stagePivot);

    const { handGroup, fingerRefs, jointMat, halo } = buildStylizedHand();
    stagePivot.add(handGroup);

    // Orbiting ring of 9 glass cards
    const ringGroup = new THREE.Group();
    ringGroup.position.set(0, 0.35, 0);
    stagePivot.add(ringGroup);

    const cardMeshes = [];
    const cardRadius = 2.65;
    const cardGeo = new THREE.PlaneGeometry(0.95, 1.18, 1, 1);

    skills.forEach((skill, i) => {
      const angle = (i / skills.length) * Math.PI * 2;
      const baseTex = createCardTexture(skill, false);
      const activeTex = createCardTexture(skill, true);

      const mat = new THREE.MeshPhysicalMaterial({
        map: baseTex,
        transparent: true,
        opacity: 0.9,
        roughness: 0.18,
        metalness: 0.12,
        clearcoat: 1.0,
        side: THREE.DoubleSide,
      });

      const mesh = new THREE.Mesh(cardGeo, mat);
      mesh.position.set(
        Math.sin(angle) * cardRadius,
        Math.sin(angle * 2) * 0.12,
        Math.cos(angle) * cardRadius
      );
      mesh.lookAt(0, mesh.position.y, 0);
      mesh.rotateY(Math.PI);

      mesh.userData = {
        index: i,
        skill,
        baseTex,
        activeTex,
        baseAngle: angle,
      };

      ringGroup.add(mesh);
      cardMeshes.push(mesh);
    });

    // Ambient space dust
    const particleCount = 160;
    const pPositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 16;
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 12;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 1;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const pMat = new THREE.PointsMaterial({
      color: '#9db4ff',
      size: 0.035,
      transparent: true,
      opacity: 0.45,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Interaction state (drag rotation active on first page 'hero' only)
    const pointer = new THREE.Vector2(-99, -99);
    const raycaster = new THREE.Raycaster();
    let hoveredIndex = -1;
    let heroSelectedIndex = -1;
    let targetRingYaw = 0;
    let currentRingYaw = 0;
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragYawOffset = 0;
    let dragPitchOffset = 0;
    let currentPitchOffset = 0;
    let dragMoved = false;

    const targetColor = new THREE.Color('#b77bff');

    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (isDragging && stateRef.current.activeChapter === 'hero') {
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        if (Math.abs(dx) > 3 || Math.abs(dy) > 3) dragMoved = true;
        dragYawOffset += dx * 0.009;
        dragPitchOffset = Math.max(-0.42, Math.min(0.42, dragPitchOffset + dy * 0.005));
        dragStartX = e.clientX;
        dragStartY = e.clientY;
      }
    };

    const onPointerDown = (e) => {
      if (stateRef.current.activeChapter !== 'hero') return;
      if (e.target !== canvas) return;
      isDragging = true;
      dragMoved = false;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      canvas.style.cursor = 'grabbing';
    };

    const onPointerUp = () => {
      if (isDragging && !dragMoved && hoveredIndex !== -1 && stateRef.current.activeChapter === 'hero') {
        heroSelectedIndex = heroSelectedIndex === hoveredIndex ? -1 : hoveredIndex;
        if (heroSelectedIndex !== -1) {
          const desiredBase = -(heroSelectedIndex / skills.length) * Math.PI * 2;
          dragYawOffset = desiredBase - clock.getElapsedTime() * 0.16;
        }
      }
      isDragging = false;
      if (stateRef.current.activeChapter === 'hero') {
        canvas.style.cursor = hoveredIndex !== -1 ? 'pointer' : 'grab';
      } else {
        canvas.style.cursor = 'default';
      }
    };

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight, false);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('resize', onResize);

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = reducedMotionQuery.matches;
    const onMotionChange = (e) => {
      reducedMotion = e.matches;
      if (!reducedMotion && !rafId) {
        rafId = requestAnimationFrame(animate);
      }
    };
    reducedMotionQuery.addEventListener('change', onMotionChange);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      const t = reducedMotion ? 0 : clock.getElapsedTime();
      const { activeChapter: ch, activeSkillIndex: sIdx, activeAccent: acc } = stateRef.current;

      targetColor.set(acc || '#b77bff');
      rimLight.color.lerp(targetColor, 0.06);
      jointMat.emissive.lerp(targetColor, 0.06);
      halo.material.color.lerp(targetColor, 0.06);

      // Chapter-aware stage placement
      const isNarrow = window.innerWidth < 900;
      let targetX;
      let targetY;
      let targetZ;
      let targetRingOpacity;
      const targetHandScale = isNarrow ? 0.8 : 1.0;

      if (ch === 'hero') {
        targetX = isNarrow ? 0 : 1.05;
        targetY = -0.22;
        targetZ = 0;
        targetRingOpacity = 0.88;
      } else if (ch === 'services') {
        targetX = isNarrow ? 0 : 1.55;
        targetY = isNarrow ? 0.65 : -0.1;
        targetZ = isNarrow ? -0.8 : 0.25;
        targetRingOpacity = 0.82;
      } else if (ch === 'work') {
        targetX = isNarrow ? 0 : -1.5;
        targetY = -0.35;
        targetZ = -1.4;
        targetRingOpacity = 0.22;
      } else if (ch === 'process') {
        targetX = 0;
        targetY = -0.45;
        targetZ = -2.0;
        targetRingOpacity = 0.16;
      } else if (ch === 'blog' || ch === 'notfound') {
        targetX = 0;
        targetY = -0.8;
        targetZ = -3.4;
        targetRingOpacity = 0.08;
      } else {
        targetX = 0;
        targetY = -0.9;
        targetZ = -3.2;
        targetRingOpacity = 0.08;
      }

      stagePivot.position.x += (targetX - stagePivot.position.x) * 0.06;
      stagePivot.position.y += (targetY - stagePivot.position.y) * 0.06;
      stagePivot.position.z += (targetZ - stagePivot.position.z) * 0.06;
      handGroup.scale.setScalar(handGroup.scale.x + (targetHandScale - handGroup.scale.x) * 0.06);

      // Hand organic breathing + cursor follow + hero drag rotation
      const px = pointer.x > -2 ? pointer.x : 0;
      const py = pointer.y > -2 ? pointer.y : 0;
      const handDragYaw = ch === 'hero' ? dragYawOffset * 0.45 : 0;
      const targetPitch = ch === 'hero' ? dragPitchOffset : 0;
      currentPitchOffset += (targetPitch - currentPitchOffset) * 0.08;

      handGroup.rotation.y += (px * 0.35 + handDragYaw + Math.sin(t * 0.45) * 0.14 - handGroup.rotation.y) * 0.05;
      handGroup.rotation.x += (-py * 0.15 + currentPitchOffset + Math.cos(t * 0.55) * 0.05 - handGroup.rotation.x) * 0.05;
      handGroup.position.y = Math.sin(t * 1.1) * 0.08;

      fingerRefs.forEach((f, idx) => {
        const wave = Math.sin(t * 1.6 + idx * 0.65) * 0.06;
        f.pivots.forEach((p, pIdx) => {
          p.rotation.x = f.baseCurl * (pIdx + 1) * 0.65 + wave * (pIdx + 1) * 0.45;
        });
      });

      halo.rotation.z = t * 0.25;

      // Orbital ring rotation: smoothly snap active skill card to front in services, rotatable in hero
      if (ch === 'services') {
        const desiredAngle = -(sIdx / skills.length) * Math.PI * 2;
        targetRingYaw = desiredAngle;
      } else {
        targetRingYaw = t * 0.16 + (ch === 'hero' ? dragYawOffset : 0);
      }

      currentRingYaw += (targetRingYaw - currentRingYaw) * 0.07;
      ringGroup.rotation.y = currentRingYaw;
      ringGroup.rotation.x = Math.sin(t * 0.4) * 0.06 + (ch === 'services' ? 0.08 : 0.12) + currentPitchOffset * 0.55;

      // Raycast cards ONLY on the first page (hero) to show name & info right inside the 3D card
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(cardMeshes, false);
      const newHover = ch === 'hero' && hits.length > 0 ? hits[0].object.userData.index : -1;

      if (newHover !== hoveredIndex) {
        hoveredIndex = newHover;
        if (!isDragging) {
          if (ch === 'hero') {
            canvas.style.cursor = hoveredIndex >= 0 ? 'pointer' : 'grab';
          } else {
            canvas.style.cursor = 'default';
          }
        }
      } else if (ch !== 'hero' && !isDragging && canvas.style.cursor !== 'default') {
        canvas.style.cursor = 'default';
      }

      cardMeshes.forEach((mesh, idx) => {
        const isHeroFocus = ch === 'hero' && (idx === hoveredIndex || idx === heroSelectedIndex);
        const targetTex = isHeroFocus ? mesh.userData.activeTex : mesh.userData.baseTex;
        if (mesh.material.map !== targetTex) {
          mesh.material.map = targetTex;
          mesh.material.needsUpdate = true;
        }
        const isCurrent = ch === 'services' && idx === sIdx;
        const s = isHeroFocus ? 1.15 : isCurrent ? 1.08 : 1.0;
        mesh.scale.lerp(new THREE.Vector3(s, s, s), 0.1);
        const op = isHeroFocus || isCurrent ? Math.min(1, targetRingOpacity + 0.12) : targetRingOpacity;
        mesh.material.opacity += (op - mesh.material.opacity) * 0.08;
      });

      particles.rotation.y = t * 0.025;
      renderer.render(scene, camera);
      if (!reducedMotion) {
        rafId = requestAnimationFrame(animate);
      } else {
        rafId = 0;
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      reducedMotionQuery.removeEventListener('change', onMotionChange);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      cardMeshes.forEach((m) => {
        m.userData.baseTex.dispose();
        m.userData.activeTex.dispose();
        m.material.dispose();
      });
      cardGeo.dispose();
      pGeo.dispose();
      pMat.dispose();
      renderer.dispose();
    };
  }, [skills]);

  return (
    <canvas
      ref={canvasRef}
      className="stage"
      aria-label="A 3D stylized hand inside a turning ring of glass cards, one per technical skill"
    />
  );
}
