import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';

function CrownMesh() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.3;
    }
  });

  return (
    <Float speed={1.5} rotationIntensity={0.5} floatIntensity={1}>
      <group ref={groupRef}>
        {/* Crown Base */}
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[1.5, 1.5, 0.3, 8]} />
          <meshStandardMaterial 
            color="#D4AF37" 
            metalness={0.8}
            roughness={0.2}
          />
        </mesh>
        
        {/* Crown Jewels */}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const angle = (i / 8) * Math.PI * 2;
          const x = Math.cos(angle) * 1.3;
          const z = Math.sin(angle) * 1.3;
          
          return (
            <mesh key={i} position={[x, 0.2, z]}>
              <sphereGeometry args={[0.2, 8, 8]} />
              <meshStandardMaterial 
                color={i % 2 === 0 ? "#FFD700" : "#FF6B6B"}
                metalness={0.9}
                roughness={0.1}
              />
            </mesh>
          );
        })}
        
        {/* Crown Points */}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const angle = (i / 8) * Math.PI * 2;
          const x = Math.cos(angle) * 1.4;
          const z = Math.sin(angle) * 1.4;
          
          return (
            <mesh key={`point-${i}`} position={[x, 0.8, z]}>
              <coneGeometry args={[0.1, 0.6, 4]} />
              <meshStandardMaterial 
                color="#D4AF37" 
                metalness={0.8}
                roughness={0.2}
              />
            </mesh>
          );
        })}
        
        {/* Center Gem */}
        <mesh position={[0, 0.4, 0]}>
          <sphereGeometry args={[0.3, 12, 12]} />
          <meshStandardMaterial 
            color="#FFD700" 
            metalness={0.9}
            roughness={0.1}
          />
        </mesh>
      </group>
    </Float>
  );
}

interface Crown3DProps {
  className?: string;
  size?: number;
}

export default function Crown3D({ className = "", size = 100 }: Crown3DProps) {
  return (
    <div className={`${className}`} style={{ width: size, height: size }}>
      <Canvas
        camera={{ position: [0, 0, 5], fov: 60 }}
        style={{ background: 'transparent' }}
      >
        <ambientLight intensity={0.4} />
        <pointLight position={[10, 10, 10]} intensity={1} color="#D4AF37" />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#FFD700" />
        <pointLight position={[0, 10, 0]} intensity={0.8} color="#FFFFFF" />
        
        <CrownMesh />
      </Canvas>
    </div>
  );
}
