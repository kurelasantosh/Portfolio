import * as THREE from 'three';

function disposeSceneResources(scene) {
  scene.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) {
      if (Array.isArray(obj.material)) {
        obj.material.forEach((m) => m.dispose());
      } else {
        obj.material.dispose();
      }
    }
  });
}

/**
 * Shared lifecycle manager for section 3D WebGL scenes.
 * Pauses rendering when off-screen or when the browser tab is hidden,
 * normalizes frame delta across refresh rates, and disposes resources cleanly.
 */
function createManagedScene(canvas, targetEl, setup, options = {}) {
  if (!canvas || !targetEl) return () => {};

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: Boolean(options.antialias),
      powerPreference: 'high-performance',
    });
  } catch {
    return () => {};
  }

  const maxDpr = options.maxDpr ?? 1.5;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));

  const getSize = () => ({
    width: Math.max(targetEl.clientWidth || window.innerWidth, 1),
    height: Math.max(targetEl.clientHeight || window.innerHeight, 1),
  });

  const initial = getSize();
  renderer.setSize(initial.width, initial.height, false);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    options.fov ?? 55,
    initial.width / initial.height,
    0.1,
    100
  );
  camera.position.z = options.cameraZ ?? 5;

  const sceneState = setup({ scene, camera, renderer, targetEl }) || {};
  const onUpdate = sceneState.onUpdate;
  const onDispose = sceneState.onDispose;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let destroyed = false;
  let inView = true;
  let rafId = null;
  let lastTime = performance.now();

  const stopLoop = () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  const renderFrame = (now) => {
    if (destroyed) return;
    if (!inView || document.hidden) {
      rafId = null;
      return;
    }
    const dt = Math.min((now - lastTime) / 16.6667, 2.5);
    lastTime = now;

    if (onUpdate) {
      onUpdate(dt);
    }
    renderer.render(scene, camera);

    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame(renderFrame);
    } else {
      rafId = null;
    }
  };

  const startLoop = () => {
    if (destroyed || rafId !== null || !inView || document.hidden) return;
    lastTime = performance.now();
    if (prefersReducedMotion) {
      renderer.render(scene, camera);
      return;
    }
    rafId = requestAnimationFrame(renderFrame);
  };

  let lastW = initial.width;
  let lastH = initial.height;
  const handleResize = () => {
    if (destroyed) return;
    const { width, height } = getSize();
    if (width === lastW && height === lastH) return;
    lastW = width;
    lastH = height;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (prefersReducedMotion) renderer.render(scene, camera);
  };

  let resizeObserver = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(targetEl);
  }
  window.addEventListener('resize', handleResize);

  let intersectionObserver = null;
  if (options.observeVisibility !== false && typeof IntersectionObserver !== 'undefined') {
    intersectionObserver = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        if (inView) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { root: null, rootMargin: '120px 0px', threshold: 0 }
    );
    intersectionObserver.observe(targetEl);
  }

  const handleVisibilityChange = () => {
    if (document.hidden) {
      stopLoop();
    } else if (inView) {
      startLoop();
    }
  };
  document.addEventListener('visibilitychange', handleVisibilityChange);

  startLoop();

  return () => {
    destroyed = true;
    stopLoop();
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    window.removeEventListener('resize', handleResize);
    if (resizeObserver) resizeObserver.disconnect();
    if (intersectionObserver) intersectionObserver.disconnect();
    if (onDispose) onDispose();
    disposeSceneResources(scene);
    renderer.dispose();
  };
}

/**
 * Intro 3D WebGL scene (icosahedra, orbital rings, satellites, particles).
 */
export function initIntroCanvas(canvas) {
  if (!canvas) return () => {};
  return createManagedScene(
    canvas,
    canvas,
    ({ scene }) => {
      const ico = new THREE.Mesh(
        new THREE.IcosahedronGeometry(2, 1),
        new THREE.MeshBasicMaterial({ color: 0x00e5ff, wireframe: true, transparent: true, opacity: 0.15 })
      );
      scene.add(ico);

      const ico2 = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.1, 0),
        new THREE.MeshBasicMaterial({ color: 0x00e5ff, wireframe: true, transparent: true, opacity: 0.06 })
      );
      scene.add(ico2);

      for (let i = 0; i < 4; i++) {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(1.6 + i * 0.6, 0.008, 6, 56),
          new THREE.MeshBasicMaterial({
            color: i % 2 === 0 ? 0x00e5ff : 0xa78bfa,
            transparent: true,
            opacity: 0.1 - i * 0.02,
          })
        );
        ring.rotation.x = Math.PI / 2 + i * 1.1;
        ring.rotation.z = i * 0.7;
        scene.add(ring);
      }

      const satColors = [0x00e5ff, 0xa78bfa, 0xff6b35, 0x00ffb3];
      const sats = satColors.map((c, i) => {
        const m = new THREE.Mesh(
          new THREE.SphereGeometry(0.08, 8, 8),
          new THREE.MeshBasicMaterial({ color: c })
        );
        scene.add(m);
        return { mesh: m, radius: 2.2 + i * 0.5, speed: 0.5 + i * 0.12, offset: i * 1.57 };
      });

      const pN = 200;
      const pPos = new Float32Array(pN * 3);
      for (let i = 0; i < pN; i++) {
        pPos[i * 3] = (Math.random() - 0.5) * 18;
        pPos[i * 3 + 1] = (Math.random() - 0.5) * 12;
        pPos[i * 3 + 2] = (Math.random() - 0.5) * 8;
      }
      const pG = new THREE.BufferGeometry();
      pG.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
      scene.add(
        new THREE.Points(
          pG,
          new THREE.PointsMaterial({ color: 0x00e5ff, size: 0.045, transparent: true, opacity: 0.4 })
        )
      );

      let t = 0;
      return {
        onUpdate(dt) {
          t += 0.009 * dt;
          ico.rotation.x = t * 0.4;
          ico.rotation.y = t * 0.6;
          ico2.rotation.x = -t * 0.3;
          ico2.rotation.y = -t * 0.5;
          for (let i = 0; i < sats.length; i++) {
            const s = sats[i];
            s.mesh.position.x = Math.cos(t * s.speed + s.offset) * s.radius;
            s.mesh.position.y = Math.sin(t * s.speed + s.offset) * 1.5;
            s.mesh.position.z = Math.sin(t * s.speed * 1.3 + s.offset) * 0.8;
          }
        },
      };
    },
    { fov: 60, cameraZ: 5, antialias: true, observeVisibility: false }
  );
}

/**
 * Hero 3D WebGL background scene.
 */
export function initHeroCanvas(canvas, sec) {
  return createManagedScene(
    canvas,
    sec,
    ({ scene, camera }) => {
      const tk = new THREE.Mesh(
        new THREE.TorusKnotGeometry(1.7, 0.42, 64, 12),
        new THREE.MeshBasicMaterial({ color: 0x00e5ff, wireframe: true, transparent: true, opacity: 0.055 })
      );
      tk.position.set(3.2, 0.5, -1);
      scene.add(tk);

      const dd = new THREE.Mesh(
        new THREE.DodecahedronGeometry(1.15, 0),
        new THREE.MeshBasicMaterial({ color: 0xa78bfa, wireframe: true, transparent: true, opacity: 0.07 })
      );
      dd.position.set(-3.5, 1.4, -2);
      scene.add(dd);

      const oc = new THREE.Mesh(
        new THREE.OctahedronGeometry(1.1, 0),
        new THREE.MeshBasicMaterial({ color: 0xff6b35, wireframe: true, transparent: true, opacity: 0.06 })
      );
      oc.position.set(-2, -2.2, -1);
      scene.add(oc);

      const ic = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.7, 0),
        new THREE.MeshBasicMaterial({ color: 0x00ffb3, wireframe: true, transparent: true, opacity: 0.08 })
      );
      ic.position.set(0.5, 2.8, -2);
      scene.add(ic);

      const pN = 200;
      const pos = new Float32Array(pN * 3);
      const vel = new Float32Array(pN * 2);
      for (let i = 0; i < pN; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 18;
        pos[i * 3 + 1] = (Math.random() - 0.5) * 12;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 7;
        vel[i * 2] = (Math.random() - 0.5) * 0.0028;
        vel[i * 2 + 1] = (Math.random() - 0.5) * 0.0028;
      }
      const pG = new THREE.BufferGeometry();
      const posAttr = new THREE.BufferAttribute(pos, 3);
      pG.setAttribute('position', posAttr);
      scene.add(
        new THREE.Points(
          pG,
          new THREE.PointsMaterial({ color: 0x00e5ff, size: 0.034, transparent: true, opacity: 0.34 })
        )
      );

      let mx = 0;
      let my = 0;
      const onMouseMove = (e) => {
        mx = (e.clientX / window.innerWidth - 0.5) * 2;
        my = (e.clientY / window.innerHeight - 0.5) * 2;
      };
      document.addEventListener('mousemove', onMouseMove, { passive: true });

      let t = 0;
      return {
        onUpdate(dt) {
          t += 0.007 * dt;
          tk.rotation.x = t * 0.3 + my * 0.09;
          tk.rotation.y = t * 0.5 + mx * 0.09;
          dd.rotation.x = t * 0.38;
          dd.rotation.y = -t * 0.28;
          dd.position.y = 1.4 + Math.sin(t) * 0.35;
          oc.rotation.x = -t * 0.42;
          oc.rotation.y = t * 0.32;
          oc.position.y = -2.2 + Math.sin(t + 1) * 0.22;
          ic.rotation.x = t * 0.5;
          ic.rotation.y = -t * 0.4;
          ic.position.y = 2.8 + Math.sin(t + 2) * 0.2;

          for (let i = 0; i < pN; i++) {
            const i3 = i * 3;
            const i2 = i * 2;
            pos[i3] += vel[i2] * dt;
            pos[i3 + 1] += vel[i2 + 1] * dt;
            if (pos[i3] > 9 || pos[i3] < -9) vel[i2] *= -1;
            if (pos[i3 + 1] > 6 || pos[i3 + 1] < -6) vel[i2 + 1] *= -1;
          }
          posAttr.needsUpdate = true;
          camera.position.x += (mx * 0.35 - camera.position.x) * 0.03 * dt;
          camera.position.y += (-my * 0.22 - camera.position.y) * 0.03 * dt;
          camera.lookAt(scene.position);
        },
        onDispose() {
          document.removeEventListener('mousemove', onMouseMove);
        },
      };
    },
    { fov: 55, cameraZ: 5, antialias: false }
  );
}

/**
 * About section 3D WebGL scene.
 */
export function initAboutCanvas(canvas, sec) {
  return createManagedScene(
    canvas,
    sec,
    ({ scene, camera }) => {
      const tk = new THREE.Mesh(
        new THREE.TorusGeometry(1.6, 0.4, 12, 56),
        new THREE.MeshBasicMaterial({ color: 0xa78bfa, wireframe: true, transparent: true, opacity: 0.06 })
      );
      tk.position.set(3, 0, -1);
      scene.add(tk);

      const pN = 80;
      const pos = new Float32Array(pN * 3);
      for (let i = 0; i < pN; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 18;
        pos[i * 3 + 1] = (Math.random() - 0.5) * 12;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 6;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      scene.add(
        new THREE.Points(
          g,
          new THREE.PointsMaterial({ color: 0xa78bfa, size: 0.032, transparent: true, opacity: 0.25 })
        )
      );

      let t = 0;
      return {
        onUpdate(dt) {
          t += 0.005 * dt;
          tk.rotation.x = t * 0.2;
          tk.rotation.y = t * 0.3;
          camera.position.y = Math.sin(t) * 0.1;
        },
      };
    },
    { fov: 55, cameraZ: 5, antialias: false }
  );
}

/**
 * Skills section 3D constellation WebGL scene (reusable pre-allocated line buffer).
 */
export function initSkillsCanvas(canvas, sec) {
  return createManagedScene(
    canvas,
    sec,
    ({ scene }) => {
      const pN = 48;
      const pos = new Float32Array(pN * 3);
      const vel = new Float32Array(pN * 3);
      for (let i = 0; i < pN; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 12;
        pos[i * 3 + 1] = (Math.random() - 0.5) * 8;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 4;
        vel[i * 3] = (Math.random() - 0.5) * 0.004;
        vel[i * 3 + 1] = (Math.random() - 0.5) * 0.004;
        vel[i * 3 + 2] = (Math.random() - 0.5) * 0.002;
      }
      const g = new THREE.BufferGeometry();
      const posAttr = new THREE.BufferAttribute(pos, 3);
      g.setAttribute('position', posAttr);
      scene.add(
        new THREE.Points(
          g,
          new THREE.PointsMaterial({ color: 0x00ffb3, size: 0.045, transparent: true, opacity: 0.6 })
        )
      );

      const maxSegments = (pN * (pN - 1)) / 2;
      const linePos = new Float32Array(maxSegments * 6);
      const lineGeom = new THREE.BufferGeometry();
      const lineAttr = new THREE.BufferAttribute(linePos, 3);
      lineAttr.setUsage(THREE.DynamicDrawUsage);
      lineGeom.setAttribute('position', lineAttr);
      lineGeom.setDrawRange(0, 0);

      const lineMat = new THREE.LineBasicMaterial({ color: 0x00ffb3, transparent: true, opacity: 0.08 });
      const lineMesh = new THREE.LineSegments(lineGeom, lineMat);
      lineMesh.frustumCulled = false;
      scene.add(lineMesh);

      const maxDistSq = 2.2 * 2.2;

      return {
        onUpdate(dt) {
          for (let i = 0; i < pN; i++) {
            const i3 = i * 3;
            pos[i3] += vel[i3] * dt;
            pos[i3 + 1] += vel[i3 + 1] * dt;
            pos[i3 + 2] += vel[i3 + 2] * dt;
            if (pos[i3] > 6 || pos[i3] < -6) vel[i3] *= -1;
            if (pos[i3 + 1] > 4 || pos[i3 + 1] < -4) vel[i3 + 1] *= -1;
            if (pos[i3 + 2] > 2 || pos[i3 + 2] < -2) vel[i3 + 2] *= -1;
          }
          posAttr.needsUpdate = true;

          let writeIdx = 0;
          for (let i = 0; i < pN; i++) {
            const i3 = i * 3;
            const xi = pos[i3];
            const yi = pos[i3 + 1];
            const zi = pos[i3 + 2];
            for (let j = i + 1; j < pN; j++) {
              const j3 = j * 3;
              const dx = xi - pos[j3];
              const dy = yi - pos[j3 + 1];
              const dz = zi - pos[j3 + 2];
              if (dx * dx + dy * dy + dz * dz < maxDistSq) {
                linePos[writeIdx++] = xi;
                linePos[writeIdx++] = yi;
                linePos[writeIdx++] = zi;
                linePos[writeIdx++] = pos[j3];
                linePos[writeIdx++] = pos[j3 + 1];
                linePos[writeIdx++] = pos[j3 + 2];
              }
            }
          }
          lineAttr.needsUpdate = true;
          lineGeom.setDrawRange(0, writeIdx / 3);
        },
      };
    },
    { fov: 55, cameraZ: 5, antialias: false }
  );
}

/**
 * Projects section 3D WebGL scene.
 */
export function initProjCanvas(canvas, sec) {
  return createManagedScene(
    canvas,
    sec,
    ({ scene, camera }) => {
      const pN = 90;
      const pos = new Float32Array(pN * 3);
      for (let i = 0; i < pN; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 16;
        pos[i * 3 + 1] = (Math.random() - 0.5) * 10;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 4;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      scene.add(
        new THREE.Points(
          g,
          new THREE.PointsMaterial({ color: 0xa78bfa, size: 0.038, transparent: true, opacity: 0.3 })
        )
      );

      let t = 0;
      return {
        onUpdate(dt) {
          t += 0.005 * dt;
          camera.position.y = Math.sin(t) * 0.15;
        },
      };
    },
    { fov: 55, cameraZ: 4, antialias: false }
  );
}

/**
 * Experience section 3D wave WebGL scene.
 */
export function initExperienceCanvas(canvas, sec) {
  return createManagedScene(
    canvas,
    sec,
    ({ scene }) => {
      const pN = 72;
      const pos = new Float32Array(pN * 3);
      for (let i = 0; i < pN; i++) {
        pos[i * 3] = (i / pN) * 16 - 8;
        pos[i * 3 + 1] = 0;
        pos[i * 3 + 2] = 0;
      }
      const g = new THREE.BufferGeometry();
      const posAttr = new THREE.BufferAttribute(pos, 3);
      g.setAttribute('position', posAttr);
      scene.add(
        new THREE.Points(
          g,
          new THREE.PointsMaterial({ color: 0xff6b35, size: 0.038, transparent: true, opacity: 0.4 })
        )
      );

      let t = 0;
      return {
        onUpdate(dt) {
          t += 0.015 * dt;
          for (let i = 0; i < pN; i++) {
            const x = pos[i * 3];
            pos[i * 3 + 1] = Math.sin(x * 0.5 + t) * 0.8 + Math.cos(x * 0.3 + t) * 0.4;
          }
          posAttr.needsUpdate = true;
        },
      };
    },
    { fov: 55, cameraZ: 5, antialias: false }
  );
}

/**
 * Certifications section 3D WebGL scene.
 */
export function initCertificationsCanvas(canvas, sec) {
  return createManagedScene(
    canvas,
    sec,
    ({ scene, camera }) => {
      const tk = new THREE.Mesh(
        new THREE.OctahedronGeometry(1.3, 0),
        new THREE.MeshBasicMaterial({ color: 0xa78bfa, wireframe: true, transparent: true, opacity: 0.075 })
      );
      tk.position.set(-3.5, 0, -1);
      scene.add(tk);

      const tk2 = new THREE.Mesh(
        new THREE.OctahedronGeometry(1, 0),
        new THREE.MeshBasicMaterial({ color: 0x00e5ff, wireframe: true, transparent: true, opacity: 0.065 })
      );
      tk2.position.set(3.5, 1, -2);
      scene.add(tk2);

      const pN = 80;
      const pos = new Float32Array(pN * 3);
      for (let i = 0; i < pN; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 18;
        pos[i * 3 + 1] = (Math.random() - 0.5) * 12;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 6;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      scene.add(
        new THREE.Points(
          g,
          new THREE.PointsMaterial({ color: 0xa78bfa, size: 0.032, transparent: true, opacity: 0.28 })
        )
      );

      let t = 0;
      return {
        onUpdate(dt) {
          t += 0.005 * dt;
          tk.rotation.x = t * 0.25;
          tk.rotation.y = t * 0.35;
          tk2.rotation.x = -t * 0.3;
          tk2.rotation.y = t * 0.2;
          camera.position.y = Math.sin(t) * 0.08;
        },
      };
    },
    { fov: 55, cameraZ: 5, antialias: false }
  );
}

/**
 * Resume section 3D WebGL scene.
 */
export function initResumeCanvas(canvas, sec) {
  return createManagedScene(
    canvas,
    sec,
    ({ scene, camera }) => {
      const tk = new THREE.Mesh(
        new THREE.DodecahedronGeometry(1.6, 0),
        new THREE.MeshBasicMaterial({ color: 0xff6b35, wireframe: true, transparent: true, opacity: 0.065 })
      );
      tk.position.set(-2, 0, -1);
      scene.add(tk);

      const pN = 100;
      const pos = new Float32Array(pN * 3);
      for (let i = 0; i < pN; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 18;
        pos[i * 3 + 1] = (Math.random() - 0.5) * 12;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 6;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      scene.add(
        new THREE.Points(
          g,
          new THREE.PointsMaterial({ color: 0xff6b35, size: 0.032, transparent: true, opacity: 0.25 })
        )
      );

      let t = 0;
      return {
        onUpdate(dt) {
          t += 0.004 * dt;
          tk.rotation.x = t * 0.2;
          tk.rotation.y = t * 0.3;
          camera.position.y = Math.sin(t) * 0.1;
        },
      };
    },
    { fov: 55, cameraZ: 5, antialias: false }
  );
}

/**
 * Contact section 3D WebGL scene + CSS particles.
 */
export function initContactCanvas(canvas, sec) {
  return createManagedScene(
    canvas,
    sec,
    ({ scene, camera }) => {
      const tk = new THREE.Mesh(
        new THREE.TorusKnotGeometry(2.2, 0.55, 64, 12),
        new THREE.MeshBasicMaterial({ color: 0x00e5ff, wireframe: true, transparent: true, opacity: 0.04 })
      );
      scene.add(tk);

      const sphColors = [0xa78bfa, 0xff6b35, 0x00ffb3, 0xff4da6];
      const sphs = sphColors.map((c) => {
        const m = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.6, 0),
          new THREE.MeshBasicMaterial({ color: c, wireframe: true, transparent: true, opacity: 0.09 })
        );
        scene.add(m);
        return m;
      });

      const pN = 180;
      const pos = new Float32Array(pN * 3);
      const vel = new Float32Array(pN * 2);
      for (let i = 0; i < pN; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 20;
        pos[i * 3 + 1] = (Math.random() - 0.5) * 14;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 8;
        vel[i * 2] = (Math.random() - 0.5) * 0.002;
        vel[i * 2 + 1] = (Math.random() - 0.5) * 0.002;
      }
      const pG = new THREE.BufferGeometry();
      const posAttr = new THREE.BufferAttribute(pos, 3);
      pG.setAttribute('position', posAttr);
      scene.add(
        new THREE.Points(
          pG,
          new THREE.PointsMaterial({ color: 0x00e5ff, size: 0.032, transparent: true, opacity: 0.28 })
        )
      );

      let mx = 0;
      let my = 0;
      const onMouseMove = (e) => {
        mx = (e.clientX / window.innerWidth - 0.5) * 2;
        my = (e.clientY / window.innerHeight - 0.5) * 2;
      };
      document.addEventListener('mousemove', onMouseMove, { passive: true });

      const createdParticles = [];
      for (let i = 0; i < 10; i++) {
        const p = document.createElement('div');
        p.className = 'c-particle';
        const sz = Math.random() * 4 + 2;
        p.style.cssText = `width:${sz}px;height:${sz}px;left:${Math.random() * 100}%;bottom:${Math.random() * 15}%;background:rgba(0,229,255,${Math.random() * 0.12 + 0.03});animation-duration:${Math.random() * 12 + 8}s;animation-delay:${Math.random() * 6}s`;
        sec.appendChild(p);
        createdParticles.push(p);
      }

      let t = 0;
      return {
        onUpdate(dt) {
          t += 0.006 * dt;
          tk.rotation.x = t * 0.25 + my * 0.06;
          tk.rotation.y = t * 0.4 + mx * 0.06;
          for (let i = 0; i < sphs.length; i++) {
            const s = sphs[i];
            const a = (i / sphs.length) * Math.PI * 2 + t * 0.35;
            s.position.x = Math.cos(a) * 4.5;
            s.position.y = Math.sin(a) * 2.8;
            s.rotation.x = t * 0.5;
            s.rotation.y = -t * 0.4;
          }
          for (let i = 0; i < pN; i++) {
            const i3 = i * 3;
            const i2 = i * 2;
            pos[i3] += vel[i2] * dt;
            pos[i3 + 1] += vel[i2 + 1] * dt;
            if (pos[i3] > 10 || pos[i3] < -10) vel[i2] *= -1;
            if (pos[i3 + 1] > 7 || pos[i3 + 1] < -7) vel[i2 + 1] *= -1;
          }
          posAttr.needsUpdate = true;
          camera.position.x += (mx * 0.3 - camera.position.x) * 0.02 * dt;
          camera.position.y += (-my * 0.2 - camera.position.y) * 0.02 * dt;
          camera.lookAt(scene.position);
        },
        onDispose() {
          document.removeEventListener('mousemove', onMouseMove);
          createdParticles.forEach((p) => p.remove());
        },
      };
    },
    { fov: 60, cameraZ: 5, antialias: false }
  );
}
