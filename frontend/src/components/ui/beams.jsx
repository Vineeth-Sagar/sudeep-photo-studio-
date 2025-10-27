import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function BeamsInner({
  beamWidth = 0.08,
  beamHeight = 6,
  beamNumber = 12,
  lightColor = '#ffffff',
  speed = 2,
  noiseIntensity = 1.75,
  scale = 0.2,
  rotation = 0,
}) {
  const groupRef = useRef();
  const material = useMemo(() => new THREE.MeshBasicMaterial({
    color: new THREE.Color(lightColor),
    transparent: true,
    opacity: 0.12,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  }), [lightColor]);

  const beams = useMemo(() => {
    const arr = [];
    for (let i = 0; i < beamNumber; i++) {
      arr.push({
        x: (Math.random() * 2 - 1) * 8,
        y: (Math.random() * 2 - 1) * 3,
        z: -Math.random() * 8,
        rot: Math.random() * Math.PI * 2,
        vel: (0.15 + Math.random() * 0.35) * (speed * 0.6),
        phase: Math.random() * Math.PI * 2,
      });
    }
    return arr;
  }, [beamNumber, speed]);

  useFrame((_, delta) => {
    const g = groupRef.current;
    if (!g) return;
    const s = 1 + scale;
    g.scale.set(s, s, s);
    g.rotation.z = THREE.MathUtils.degToRad(rotation);

    g.children.forEach((mesh, i) => {
      const d = beams[i];
      d.x += d.vel * delta;
      d.phase += delta * speed;
      const sway = Math.sin(d.phase) * noiseIntensity * 0.2;
      let x = d.x;
      if (x > 10) x = -10; // wrap
      mesh.position.set(x, sway, d.z);
      mesh.rotation.z += delta * 0.15;
    });
  });

  return (
    <group ref={groupRef}>
      {beams.map((d, i) => (
        <mesh key={i} position={[d.x, d.y, d.z]} rotation={[Math.PI / 2, 0, d.rot]} material={material}>
          <planeGeometry args={[beamWidth, beamHeight]} />
        </mesh>
      ))}
    </group>
  );
}

export default function BeamsBackground(props) {
  return (
    <div className="beams-background">
      <Canvas gl={{ alpha: false, antialias: true }} dpr={[1, 2]} camera={{ fov: 60, position: [0, 0, 8] }}>
        <color attach="background" args={["#0b0b0f"]} />
        <BeamsInner {...props} />
      </Canvas>
    </div>
  );
}
