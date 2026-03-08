import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface MouseProps {
  position: THREE.Vector3;
}

export const Mouse: React.FC<MouseProps> = ({ position }) => {
  const meshRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.05;
      meshRef.current.position.y = position.y + Math.sin(state.clock.elapsedTime * 5) * 0.1;
    }
  });

  return (
    <group ref={meshRef} position={position}>
      {/* Body */}
      <mesh>
        <sphereGeometry args={[0.3, 12, 12]} scale={[1.5, 1, 1]} />
        <meshStandardMaterial color="#888888" />
      </mesh>
      {/* Ears */}
      <mesh position={[0.2, 0.2, 0.2]}>
        <sphereGeometry args={[0.1, 8, 8]} />
        <meshStandardMaterial color="#ff9999" />
      </mesh>
      <mesh position={[0.2, 0.2, -0.2]}>
        <sphereGeometry args={[0.1, 8, 8]} />
        <meshStandardMaterial color="#ff9999" />
      </mesh>
      {/* Tail */}
      <mesh position={[-0.4, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.02, 0.02, 0.6]} />
        <meshStandardMaterial color="#ff9999" />
      </mesh>
    </group>
  );
};
