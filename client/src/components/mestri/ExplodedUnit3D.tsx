/*!
 * Mestri · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import React, { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

function OutdoorUnitMesh({ exploded = true }: { exploded?: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const fanRef = useRef<THREE.Mesh>(null);
  const capRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(t * 0.45) * 0.28 + 0.35;
      groupRef.current.rotation.x = Math.sin(t * 0.3) * 0.06 + 0.12;
    }
    if (fanRef.current) {
      fanRef.current.rotation.z = t * 1.4;
    }
    if (capRef.current) {
      const mat = capRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.45 + Math.sin(t * 3.5) * 0.35;
    }
  });

  const spread = exploded ? 0.55 : 0;

  return (
    <group ref={groupRef} scale={1.1}>
      {/* Rear condenser casing */}
      <mesh position={[0, 0, -0.45 - spread * 0.5]}>
        <boxGeometry args={[2.3, 1.55, 0.25]} />
        <meshStandardMaterial color="#CFCFC8" roughness={0.6} metalness={0.2} />
      </mesh>
      {/* Outer chassis */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[2.35, 1.6, 0.72]} />
        <meshStandardMaterial color="#E9E9E4" roughness={0.5} metalness={0.15} wireframe={exploded} />
      </mesh>
      {/* Compressor cylinder */}
      <mesh position={[0.62, -0.25, 0.05]}>
        <cylinderGeometry args={[0.28, 0.28, 0.85, 20]} />
        <meshStandardMaterial color="#212427" roughness={0.4} metalness={0.6} />
      </mesh>
      {/* Outdoor Fan assembly (slides forward) */}
      <mesh ref={fanRef} position={[-0.45, 0.02, 0.52 + spread]}>
        <torusGeometry args={[0.42, 0.07, 12, 24]} />
        <meshStandardMaterial color="#0D0E0F" roughness={0.45} />
      </mesh>
      {/* Outdoor PCB (slides up-right) */}
      <mesh position={[0.62, 0.52 + spread * 0.45, 0.12]}>
        <boxGeometry args={[0.78, 0.14, 0.52]} />
        <meshStandardMaterial color="#16794A" roughness={0.5} />
      </mesh>
      {/* Glowing Hi-Vis Yellow Run Capacitor (the likely fault!) */}
      <mesh ref={capRef} position={[0.92 + spread * 0.55, 0.18, 0.38 + spread * 0.4]}>
        <boxGeometry args={[0.36, 0.24, 0.18]} />
        <meshStandardMaterial color="#FFC21A" emissive="#FFC21A" emissiveIntensity={0.65} roughness={0.3} />
      </mesh>
    </group>
  );
}

export function ExplodedUnit3D({
  exploded = true,
  className = "h-[320px] sm:h-[380px]",
}: {
  exploded?: boolean;
  className?: string;
}) {
  const [canWebGL, setCanWebGL] = useState(false);

  useEffect(() => {
    try {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) return;
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
      if (gl) setCanWebGL(true);
    } catch {
      setCanWebGL(false);
    }
  }, []);

  if (!canWebGL) {
    // High-contrast crisp SVG fallback poster (no WebGL / reduced motion)
    return (
      <div
        className={`relative rounded-[var(--radius-lg)] border-2 border-[var(--ink)] bg-[var(--surface)] p-5 flex flex-col justify-between ${className}`}
        aria-label="Exploded split-AC outdoor unit showing capacitor fault isolation"
      >
        <div className="flex items-center justify-between text-label">
          <span className="font-mono-code text-[var(--ink-2)]">KC-18INV-R32 · OUTDOOR UNIT</span>
          <span className="px-2 py-0.5 rounded-[var(--radius-sm)] bg-[var(--primary)] text-[var(--on-primary)] font-bold">
            Likely fault: 2.5 µF Cap
          </span>
        </div>
        <svg viewBox="0 0 360 200" className="w-full h-auto my-2">
          <rect x="20" y="25" width="210" height="145" rx="8" fill="#E9E9E4" stroke="#0D0E0F" strokeWidth="2.5" />
          <circle cx="95" cy="98" r="48" fill="#0D0E0F" />
          <circle cx="95" cy="98" r="14" fill="#FFC21A" />
          <rect x="160" y="42" width="54" height="34" rx="4" fill="#16794A" />
          <rect x="166" y="88" width="44" height="68" rx="6" fill="#212427" />
          <line x1="214" y1="75" x2="262" y2="75" stroke="#0D0E0F" strokeWidth="2" strokeDasharray="4 4" />
          <rect x="262" y="52" width="76" height="46" rx="6" fill="#FFC21A" stroke="#0D0E0F" strokeWidth="2.5" />
          <text x="272" y="73" fill="#0D0E0F" fontSize="10" fontWeight="bold" fontFamily="monospace">CAP 2.5µF</text>
          <text x="272" y="88" fill="#0D0E0F" fontSize="9" fontFamily="monospace">p. 34</text>
        </svg>
        <div className="text-body-sm text-[var(--ink-2)]">
          Checks capacitor (₹240) before condemning the outdoor PCB (₹3,800).
        </div>
      </div>
    );
  }

  return (
    <div className={`relative rounded-[var(--radius-lg)] border-2 border-[var(--ink)] bg-[var(--surface)] overflow-hidden shadow-[var(--shadow-2)] ${className}`}>
      <div className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-[var(--radius-sm)] bg-[var(--surface)]/95 border border-[var(--line)] text-label font-mono-code text-[var(--ink)]">
        KC-18INV-R32 · Exploded View
      </div>
      <div className="absolute bottom-3 right-3 z-10 px-3 py-1 rounded-[var(--radius-sm)] bg-[var(--primary)] border border-[var(--ink)] text-label font-bold text-[var(--on-primary)]">
        Likely fault: Fan Capacitor (2.5–3.0 µF, p. 34)
      </div>
      <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0.5, 4.3], fov: 38 }}>
        <ambientLight intensity={0.85} />
        <directionalLight position={[4, 6, 5]} intensity={1.1} />
        <OutdoorUnitMesh exploded={exploded} />
      </Canvas>
    </div>
  );
}
