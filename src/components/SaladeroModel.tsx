import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, Text, Float } from '@react-three/drei';
import * as THREE from 'three';

interface SaladeroModelProps {
  isProposed: boolean;
}

const SaladeroModel: React.FC<SaladeroModelProps> = ({ isProposed }) => {
  const craneRef = useRef<THREE.Group>(null);

  // Dimensions (meters) from sketch
  const recinto = { largo: 24, ancho: 11.14, alto: 6.9 };
  const wallThickness = 0.24; 
  const POOL_LARGO = 17.8;
  const PULMON_WIDTH = 1.0;
  
  // High-precision positions based on sketch (Center X = 0)
  // Swapped X values because the coordinates appear inverted in the render (P1 should be Right)
  const pools = useMemo(() => [
    { name: 'P1', largo: POOL_LARGO, ancho: 1.09, x: 4.785 },
    { name: 'P2', largo: POOL_LARGO, ancho: 2.20, x: 1.568 },
    { name: 'P3', largo: POOL_LARGO, ancho: 4.27, x: -3.199 },
  ], []);

  const corridors = useMemo(() => [
    { name: 'P1-P2', ancho: 1.10, x: 3.454 },
    { name: 'P2-P3', ancho: 1.06, x: -0.298 },
  ], []);

  // alignment based on total 24m length
  const poolZOffset = 2.1; // Centers the 17.8m pools in the range Z -6.8 to 11.0
  const pulmonZ = 11.5;   // Center of the 1.0m slice at the back (11.0 to 12.0)
  const frontAreaZ = -9.4; // Center of the 5.2m slice at the front (-12.0 to -6.8)

  // Modifications Parameters
  const currentDepth = 1.50;
  const proposedDepth = 1.90; // 1.50 + 0.40 elevation
  const elevationWall = 0.40;
  
  const currentWallFront = 1.09;
  const floorIncline = 0.70;
  
  const craneBaseHeight = 4.0;
  const elevationCrane = 1.20;
  const columnTopExtension = 1.20; 
  const personHeight = 1.75;

  // Active values based on state
  const activeDepth = isProposed ? proposedDepth : currentDepth;
  const activeCraneLevel = isProposed ? craneBaseHeight + elevationCrane : craneBaseHeight;
  const activeBrineLevel = isProposed ? 1.83 : 1.43; // Adjusted for new total wall height (1.49m)
  const activeIncline = floorIncline;

  useFrame((state) => {
    if (craneRef.current) {
      // Gentle animation for the crane
      craneRef.current.position.z = Math.sin(state.clock.elapsedTime * 0.3) * 8;
    }
  });

  return (
    <>
      <PerspectiveCamera makeDefault position={[-18, 15, -20]} />
      <OrbitControls 
        makeDefault 
        enableDamping
        maxPolarAngle={Math.PI / 2.1}
        minDistance={5}
        maxDistance={60}
      />
      
      <color attach="background" args={['#0a0f1e']} />
      <ambientLight intensity={0.8} />
      <directionalLight 
        position={[15, 25, 15]} 
        intensity={1.2} 
        castShadow 
      />
      
      {/* Floor / Ramp Base */}
      <group position={[0, -0.05, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[50, 50]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        
        {/* Sloped Surfaces (Pasillos) */}
        {corridors.map((cor, i) => (
           <mesh key={i} rotation={[Math.atan(activeIncline / POOL_LARGO), 0, 0]} position={[cor.x, -activeIncline/2, poolZOffset]} receiveShadow>
             <boxGeometry args={[cor.ancho, 0.1, POOL_LARGO]} />
             <meshStandardMaterial color="#334155" roughness={1} />
           </mesh>
        ))}

        {/* Front Area (Plano) */}
        <mesh position={[0, 0, frontAreaZ]} receiveShadow>
          <boxGeometry args={[recinto.ancho + 4, 0.1, 5.2]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        
        <gridHelper args={[40, 40, "#1e293b", "#0f172a"]} position={[0, 0, 0]} />
      </group>

      {/* Human Scale Ref (At center front) */}
      <group position={[0, 0, -9.5]}>
        <mesh position={[0, personHeight/2, 0]} castShadow>
          <capsuleGeometry args={[0.2, personHeight - 0.4, 4, 8]} />
          <meshStandardMaterial color="#eab308" />
        </mesh>
        <Text position={[0, personHeight + 0.5, 0]} fontSize={0.3} color="white" rotation={[0, Math.PI, 0]}>OPERARIO</Text>
      </group>

    <group>
        {pools.map((pool) => {
          const zOffset = poolZOffset; 
          const isP1 = pool.name === 'P1';
          const labelY = currentWallFront + (isProposed ? elevationWall : 0);
          
          // Helper for wall segments
          const WallSegment = ({ length, z, hBase, hExtra, colorExtra, label }: any) => (
            <group position={[0, 0, z]}>
              {/* Internal basin area */}
              <mesh position={[0, -activeDepth / 2, 0]} receiveShadow>
                <boxGeometry args={[pool.ancho, activeDepth, length]} />
                <meshStandardMaterial color="#0f172a" />
              </mesh>

              {/* Base Wall */}
              <mesh position={[0, hBase / 2, 0]} castShadow receiveShadow>
                <boxGeometry args={[pool.ancho + wallThickness*2, hBase, length + wallThickness*2]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.3} />
              </mesh>
              {/* Proposed Elevation */}
              {isProposed && hExtra > 0 && (
                <mesh position={[0, hBase + hExtra / 2, 0]} castShadow>
                  <boxGeometry args={[pool.ancho + wallThickness*2 + 0.01, hExtra, length + wallThickness*2 + 0.01]} />
                  <meshStandardMaterial color={colorExtra} />
                </mesh>
              )}

              {label && isProposed && (
                <group position={[pool.ancho/2 + 0.7, hBase + hExtra, 0]}>
                   <Text rotation={[0, -Math.PI/2, 0]} fontSize={0.15} color={colorExtra}>
                     H: {(hBase + hExtra).toFixed(3)}m
                   </Text>
                </group>
              )}
            </group>
          );

          // Separation in P1: Pre-enfriado (front) vs Blando (back)
          // "Separación propuesta en P1 es a los 3 metros desde el frente"
          const p1FrontLength = 3.0;
          const p1BackLength = pool.largo - p1FrontLength;

          return (
            <group key={pool.name} position={[pool.x, 0, zOffset]}>
              {/* P1 Split or Full Pool */}
              {isP1 ? (
                <>
                  {/* P1 Frente: PRE-ENFRIADO DUROS (Stay low) */}
                  <WallSegment 
                    length={p1FrontLength} 
                    z={-pool.largo/2 + p1FrontLength/2} 
                    hBase={currentWallFront} 
                    hExtra={0} 
                    colorExtra="#10b981" 
                    label={true}
                  />
                  {/* P1 Back: BLANDO (Elevates) */}
                  <WallSegment 
                    length={p1BackLength} 
                    z={pool.largo/2 - p1BackLength/2} 
                    hBase={currentWallFront} 
                    hExtra={elevationWall} 
                    colorExtra="#10b981" 
                    label={true}
                  />
                  
                  {/* Internal Separation Wall (The "Separación Propuesta") */}
                  <mesh position={[0, (currentWallFront - activeDepth) / 2, -pool.largo/2 + p1FrontLength]} castShadow>
                    <boxGeometry args={[pool.ancho, activeDepth + currentWallFront, 0.15]} />
                    <meshStandardMaterial color="#64748b" />
                  </mesh>
                </>
              ) : (
                <WallSegment 
                  length={pool.largo} 
                  z={0} 
                  hBase={currentWallFront} 
                  hExtra={elevationWall} 
                  colorExtra={pool.name === 'P2' ? "#0ea5e9" : "#6366f1"} 
                  label={true}
                />
              )}

              {/* Brine Surface */}
              <mesh position={[0, -(currentDepth - currentWallFront) + activeBrineLevel, 0]}>
                <boxGeometry args={[pool.ancho - 0.05, 0.05, pool.largo - 0.05]} />
                <meshStandardMaterial color="#3b82f6" transparent opacity={0.6} metalness={0.5} />
              </mesh>

              {/* Labels */}
              <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
                <Text position={[0, labelY + 1.2, 0]} fontSize={0.6} color="white" rotation={[0, Math.PI, 0]}>
                  {pool.name}
                </Text>
                
                {isP1 && (
                  <>
                    <Text position={[0, labelY + 0.5, -pool.largo/2 + p1FrontLength/2]} fontSize={0.25} color="#10b981" rotation={[0, Math.PI / 2, 0]}>PRE-ENFRIADO DUROS</Text>
                    <Text position={[0, labelY + 0.5, pool.largo/2 - p1BackLength/2]} fontSize={0.25} color="#60a5fa" rotation={[0, Math.PI / 2, 0]}>BLANDO</Text>
                  </>
                )}
                {!isP1 && (
                  <Text position={[0, labelY + 0.5, 0]} fontSize={0.3} color="white" rotation={[0, Math.PI / 2, 0]}>QUESOS DUROS</Text>
                )}
              </Float>
            </group>
          );
        })}

        {/* --- PULMÓN COMÚN --- */}
        <mesh position={[0, (currentWallFront + (isProposed ? elevationWall : 0))/2, pulmonZ]} castShadow receiveShadow>
          <boxGeometry args={[recinto.ancho, currentWallFront + (isProposed ? elevationWall : 0), PULMON_WIDTH]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </mesh>
        <Text position={[0, 4, pulmonZ]} fontSize={0.6} color="#1e293b" rotation={[0, Math.PI, 0]}>PULMÓN COMÚN</Text>
      </group>

      {/* Crane Structure */}
      <group>
        {/* Support Columns (Static heights) */}
        {[-recinto.ancho / 2, recinto.ancho / 2].map((x, i) => (
          <group key={`col-group-${i}`} position={[x, 0, 0]}>
             {[-11.5, -5.75, 0, 5.75, 11.5].map((z) => (
               <mesh key={z} position={[0, (craneBaseHeight + columnTopExtension) / 2, z]} castShadow>
                 <boxGeometry args={[0.3, craneBaseHeight + columnTopExtension, 0.3]} />
                 <meshStandardMaterial color="#f8fafc" metalness={0.2} roughness={0.5} />
               </mesh>
             ))}
          </group>
        ))}

        {/* Moving Rail and Bridge Group */}
        <group position={[0, activeCraneLevel, 0]}>
          {/* Rails (Aligned with wall limit) */}
          {[-recinto.ancho / 2, recinto.ancho / 2].map((x, i) => (
             <mesh key={`rail-${i}`} position={[x, 0, 0]} castShadow>
               <boxGeometry args={[0.4, 0.4, recinto.largo]} />
               <meshStandardMaterial color="#e2e8f0" metalness={0.3} roughness={0.4} />
             </mesh>
          ))}

          {/* Bridge (Moving Part) */}
          <group ref={craneRef}>
            <mesh position={[0, 0.5, 0]} castShadow>
              <boxGeometry args={[recinto.ancho + 0.3, 0.8, 0.6]} />
              <meshStandardMaterial color="#f59e0b" metalness={0.5} roughness={0.3} />
            </mesh>
            <mesh position={[2, 1, 0]} castShadow>
              <boxGeometry args={[1.2, 0.6, 0.8]} />
              <meshStandardMaterial color="#111" />
            </mesh>
            <mesh position={[2, -1, 0]}>
               <cylinderGeometry args={[0.015, 0.015, 4]} />
               <meshStandardMaterial color="#94a3b8" />
            </mesh>
          </group>
        </group>
      </group>

      {/* Global Dimension Annotations (Cotas) */}
      <group position={[-recinto.ancho/2 - 4.5, 0, 0]}>
         {/* Height Dimension */}
         <group position={[0, activeCraneLevel/2, -recinto.largo/2]}>
            <mesh>
               <boxGeometry args={[0.1, activeCraneLevel, 0.1]} />
               <meshBasicMaterial color="#3b82f6" />
            </mesh>
            <Text position={[-0.8, 0, 0]} fontSize={0.6} color="#3b82f6" rotation={[0, -Math.PI/2, 0]}>
              H GANCHOS: {activeCraneLevel.toFixed(2)}m
            </Text>
         </group>
         {/* Total Length Dimension */}
         <group position={[0, 0.5, 0]}>
            <Text position={[-0.8, 0, 0]} fontSize={0.7} color="#ef4444" rotation={[0, -Math.PI/2, 0]}>
              LARGO TOTAL: {recinto.largo}m
            </Text>
         </group>
      </group>

      {/* Depth Dimension */}
      <group position={[recinto.ancho/2 + 4.5, -activeDepth/2, 0]}>
         <mesh>
            <boxGeometry args={[0.1, activeDepth, 0.1]} />
            <meshBasicMaterial color="#10b981" />
         </mesh>
         <Text position={[0.8, 0, 0]} fontSize={0.6} color="#10b981" rotation={[0, Math.PI/2, 0]}>
           PROFUNDIDAD: {activeDepth.toFixed(3)}m
         </Text>
      </group>

      <axesHelper args={[2]} />
    </>
  );
};

export default SaladeroModel;
