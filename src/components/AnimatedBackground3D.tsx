import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Stars, Float } from '@react-three/drei';
import * as THREE from 'three';

function FloatingParticles({ count = 100 }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      const time = Math.random() * 100;
      const factor = 20 + Math.random() * 100;
      const speed = 0.01 + Math.random() * 0.02;
      const x = Math.random() * 2000 - 1000;
      const y = Math.random() * 2000 - 1000;
      const z = Math.random() * 2000 - 1000;
      temp.push({ time, factor, speed, x, y, z });
    }
    return temp;
  }, [count]);

  useFrame((state) => {
    if (!meshRef.current) return;

    particles.forEach((particle, i) => {
      const { time, factor, speed, x, y, z } = particle;
      const t = (state.clock.elapsedTime + time) * speed;
      
      dummy.position.set(
        x + Math.cos(t) * factor,
        y + Math.sin(t) * factor,
        z + Math.sin(t) * factor
      );
      
      dummy.scale.setScalar(0.5 + Math.sin(t) * 0.3);
      dummy.rotation.set(
        Math.sin(t) * 2,
        Math.cos(t) * 2,
        Math.sin(t) * Math.cos(t) * 2
      );
      
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    });
    
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[0.5, 8, 8]} />
      <meshBasicMaterial 
        color="#D4AF37" 
        transparent 
        opacity={0.3}
      />
    </instancedMesh>
  );
}

function FloatingGeometry() {
  const geometries = useMemo(() => [
    { type: 'box', args: [1, 1, 1] as const },
    { type: 'sphere', args: [0.5, 8, 8] as const },
    { type: 'cylinder', args: [0.5, 0.5, 1, 8] as const },
    { type: 'torus', args: [0.5, 0.2, 8, 16] as const }
  ], []);

  return (
    <>
      {geometries.map((geo, i) => (
        <Float
          key={i}
          speed={1.5}
          rotationIntensity={1}
          floatIntensity={2}
          position={[
            (Math.random() - 0.5) * 20,
            (Math.random() - 0.5) * 20,
            (Math.random() - 0.5) * 20
          ]}
        >
          <mesh>
            {geo.type === 'box' && <boxGeometry args={geo.args} />}
            {geo.type === 'sphere' && <sphereGeometry args={geo.args} />}
            {geo.type === 'cylinder' && <cylinderGeometry args={geo.args} />}
            {geo.type === 'torus' && <torusGeometry args={geo.args} />}
            <meshBasicMaterial 
              color="#FFD700" 
              transparent 
              opacity={0.2}
              wireframe
            />
          </mesh>
        </Float>
      ))}
    </>
  );
}

interface AnimatedBackground3DProps {
  className?: string;
  particleCount?: number;
}

export default function AnimatedBackground3D({ 
  className = "", 
  particleCount = 100 
}: AnimatedBackground3DProps) {
  return (
    <div className={`fixed inset-0 -z-10 ${className}`}>
      <Canvas
        camera={{ position: [0, 0, 50], fov: 75 }}
        style={{ background: 'linear-gradient(to bottom right, #000000, #1a1a1a, #000000)' }}
      >
        <ambientLight intensity={0.1} />
        <pointLight position={[10, 10, 10]} intensity={0.5} color="#D4AF37" />
        <pointLight position={[-10, -10, -10]} intensity={0.3} color="#FFD700" />
        
        <Stars 
          radius={100} 
          depth={50} 
          count={5000} 
          factor={4} 
          saturation={0} 
          fade 
          speed={1}
        />
        
        <FloatingParticles count={particleCount} />
        <FloatingGeometry />
      </Canvas>
    </div>
  );
}