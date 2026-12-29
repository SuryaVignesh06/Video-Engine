import React from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useCurrentFrame, useVideoConfig } from 'remotion';

interface ThreeHeroOrbProps {
  width?: number;
  height?: number;
  color?: string;
  wireframe?: boolean;
}

const RotatingSculpture: React.FC<{ color: string; wireframe: boolean }> = ({ color, wireframe }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  return (
    <>
      <ambientLight intensity={0.45} />
      <directionalLight position={[4, 6, 5]} intensity={1.8} color="#FFFFFF" />
      <pointLight position={[-4, -3, 3]} intensity={2.4} color={color} />
      <mesh rotation={[t * 0.45, t * 0.68, t * 0.2]}>
        <torusKnotGeometry args={[1.15, 0.36, 160, 24]} />
        <meshStandardMaterial
          color={color}
          roughness={0.22}
          metalness={0.78}
          wireframe={wireframe}
        />
      </mesh>
    </>
  );
};

/**
 * Real WebGL 3D hero element powered by @remotion/three + Three.js.
 * Driven deterministically by Remotion's `useCurrentFrame()` clock.
 */
export const ThreeHeroOrb: React.FC<ThreeHeroOrbProps> = ({
  width = 480,
  height = 480,
  color = '#7C3AED',
  wireframe = false,
}) => {
  return (
    <ThreeCanvas width={width} height={height} camera={{ position: [0, 0, 4.4], fov: 42 }}>
      <RotatingSculpture color={color} wireframe={wireframe} />
    </ThreeCanvas>
  );
};
