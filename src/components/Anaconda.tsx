import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface AnacondaProps {
  segments: THREE.Vector3[];
}

export const Anaconda: React.FC<AnacondaProps> = ({ segments }) => {
  return (
    <group>
      {segments.map((pos, index) => (
        <group key={index} position={pos}>
          {index === 0 ? (
            // Head
            <group>
              <mesh scale={[1.2, 0.8, 1]}>
                <sphereGeometry args={[0.6, 16, 16]} />
                <meshStandardMaterial color="#2d4a22" roughness={0.3} metalness={0.2} />
              </mesh>
              {/* Eyes */}
              <mesh position={[0.3, 0.2, 0.3]}>
                <sphereGeometry args={[0.1, 8, 8]} />
                <meshStandardMaterial color="yellow" emissive="yellow" emissiveIntensity={0.5} />
              </mesh>
              <mesh position={[0.3, 0.2, -0.3]}>
                <sphereGeometry args={[0.1, 8, 8]} />
                <meshStandardMaterial color="yellow" emissive="yellow" emissiveIntensity={0.5} />
              </mesh>
              {/* Tongue */}
              <mesh position={[0.6, -0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.02, 0.02, 0.4]} />
                <meshStandardMaterial color="red" />
              </mesh>
            </group>
          ) : (
            // Body segments
            <>
              <sphereGeometry args={[0.5 - (index * 0.01 > 0.2 ? 0.2 : index * 0.01), 16, 16]} />
              <meshStandardMaterial 
                color={index % 2 === 0 ? "#1e3316" : "#2d4a22"} 
                roughness={0.4}
                metalness={0.1}
              />
            </>
          )}
        </group>
      ))}
    </group>
  );
};
