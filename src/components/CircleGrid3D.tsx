import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

interface CircleGridProps {
  count?: number;
  radius?: number;
  speed?: number;
}

function CircleGridMesh({ count = 50, radius = 10, speed = 0.5 }: CircleGridProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Create positions for circles
  const positions = useMemo(() => {
    const pos = [];
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const r = radius * (0.5 + Math.random() * 0.5);
      pos.push({
        x: Math.cos(angle) * r,
        y: Math.sin(angle) * r,
        z: (Math.random() - 0.5) * 5,
        scale: 0.1 + Math.random() * 0.3,
        rotationSpeed: (Math.random() - 0.5) * 0.02,
        floatSpeed: Math.random() * 0.01
      });
    }
    return pos;
  }, [count, radius]);

  useFrame((state) => {
    if (!meshRef.current) return;

    positions.forEach((pos, i) => {
      const { x, y, z, scale, rotationSpeed, floatSpeed } = pos;
      
      // Animate position
      dummy.position.set(
        x + Math.sin(state.clock.elapsedTime * speed + i) * 0.5,
        y + Math.cos(state.clock.elapsedTime * speed + i) * 0.5,
        z + Math.sin(state.clock.elapsedTime * floatSpeed + i) * 2
      );
      
      // Animate rotation
      dummy.rotation.set(
        state.clock.elapsedTime * rotationSpeed,
        state.clock.elapsedTime * rotationSpeed * 0.5,
        state.clock.elapsedTime * rotationSpeed * 0.3
      );
      
      // Animate scale
      dummy.scale.setScalar(scale + Math.sin(state.clock.elapsedTime * 2 + i) * 0.1);
      
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    });
    
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <ringGeometry args={[0.5, 1, 16]} />
      <meshBasicMaterial 
        color="#D4AF37" 
        transparent 
        opacity={0.6}
        side={THREE.DoubleSide}
      />
    </instancedMesh>
  );
}

interface CircleGrid3DProps {
  className?: string;
  count?: number;
  radius?: number;
  speed?: number;
}

export default function CircleGrid3D({ 
  className = "", 
  count = 50, 
  radius = 10, 
  speed = 0.5 
}: CircleGrid3DProps) {
  return (
    <div className={`absolute inset-0 ${className}`}>
      <Canvas
        camera={{ position: [0, 0, 15], fov: 60 }}
        style={{ background: 'transparent' }}
      >
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} color="#D4AF37" />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#FFD700" />
        
        <CircleGridMesh count={count} radius={radius} speed={speed} />
        
        <OrbitControls 
          enableZoom={false}
          enablePan={false}
          autoRotate
          autoRotateSpeed={0.5}
          maxPolarAngle={Math.PI / 2}
          minPolarAngle={Math.PI / 2}
        />
      </Canvas>
    </div>
  );
}
