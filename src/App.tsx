/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowUp, 
  Info, 
  Layers, 
  Maximize2, 
  ChevronRight,
  Construction,
  Factory,
  Download,
  Share2
} from 'lucide-react';
import { Html } from '@react-three/drei';
import SaladeroModel from './components/SaladeroModel';

export default function App() {
  const [isProposed, setIsProposed] = useState(false);
  const [showSpecs, setShowSpecs] = useState(true);

  const exportData = useCallback(() => {
    const data = {
      proyecto: "Ampliación Saladero de Quesos",
      estado: isProposed ? "Propuesta Modificada" : "Estado Actual",
      dimensiones: {
        recinto: "23,00m x 11,14m x 6,90m",
        elevacion_pared: "+40 cm",
        elevacion_carrilera: "+120 cm",
        nueva_profundidad: "1,90 m"
      }
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `especificaciones_saladero_${isProposed ? 'propuesta' : 'actual'}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }, [isProposed]);

  const stats = [
    { label: 'Profundidad Pileta', current: '1,50 m', proposed: '1,90 m', unit: 'm' },
    { label: 'Nivel Salmuera', current: '1,43 m', proposed: '1,83 m', unit: 'm' },
    { label: 'Altura Pared Visible', current: '1,09 m', proposed: '1,49 m', unit: 'm' },
    { label: 'Elevación Carrilera', current: '0,00 m', proposed: '+1,20 m', unit: 'm' },
    { label: 'P1: Separación Interna', current: 'Ninguna', proposed: '1/3 (Duros/Blando)', unit: '' },
  ];

  return (
    <div className="relative w-full h-screen bg-slate-900 overflow-hidden font-sans text-slate-100">
      {/* 3D Canvas */}
      <div className="absolute inset-0 z-0">
        <Canvas shadows dpr={[1, 2]} gl={{ preserveDrawingBuffer: true }}>
          <React.Suspense fallback={<Html center className="text-white font-bold whitespace-nowrap bg-slate-900/50 p-4 rounded-lg">Cargando 3D...</Html>}>
            <SaladeroModel isProposed={isProposed} />
          </React.Suspense>
        </Canvas>
      </div>

      {/* Header UI */}
      <header className="absolute top-0 left-0 right-0 p-6 z-10 flex justify-between items-start pointer-events-none">
        <div className="pointer-events-auto bg-slate-950/80 backdrop-blur-md p-4 rounded-xl border border-slate-700 shadow-2xl">
          <div className="flex items-center gap-3 mb-1">
            <Factory className="text-blue-400 w-6 h-6" />
            <h1 className="text-xl font-bold tracking-tight uppercase">Ingeniería de Planta</h1>
          </div>
          <p className="text-slate-400 text-sm">Saladero: Modelo de Ampliación</p>
        </div>

        <div className="pointer-events-auto flex gap-3">
          {!showSpecs && (
            <button 
              onClick={() => setShowSpecs(true)}
              title="Mostrar Especificaciones"
              className="p-3 rounded-full bg-blue-600 hover:bg-blue-500 text-white transition-all shadow-lg ring-4 ring-blue-500/20"
            >
              <Info className="w-5 h-5" />
            </button>
          )}
          <button 
            onClick={exportData}
            title="Exportar Especificaciones"
            className="p-3 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-600 transition-colors shadow-lg"
          >
            <Download className="w-5 h-5" />
          </button>
          <button 
            onClick={() => setIsProposed(!isProposed)}
            className={`flex items-center gap-2 px-6 py-3 rounded-full font-semibold transition-all duration-300 shadow-lg ${
              isProposed 
              ? "bg-emerald-600 text-white ring-4 ring-emerald-500/30" 
              : "bg-blue-600 text-white hover:bg-blue-500 ring-4 ring-blue-500/20"
            }`}
          >
            {isProposed ? <Construction className="w-5 h-5 animate-pulse" /> : <Layers className="w-5 h-5" />}
            {isProposed ? "Ver Estado Original" : "Ver Propuesta (+1.20m)"}
          </button>
        </div>
      </header>


      {/* Side Info Panel */}
      <AnimatePresence>
        {showSpecs && (
          <motion.aside 
            initial={{ x: 350, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 350, opacity: 0 }}
            transition={{ type: 'spring', damping: 20, stiffness: 100 }}
            className="absolute top-24 right-6 w-80 z-10 space-y-4 pointer-events-none"
          >
            <div className="pointer-events-auto bg-slate-950/90 backdrop-blur-md p-5 rounded-2xl border border-slate-700 shadow-xl overflow-hidden relative">
              <button 
                onClick={() => setShowSpecs(false)}
                className="absolute top-4 right-4 p-1 rounded-lg hover:bg-slate-800 text-slate-500 hover:text-slate-100 transition-colors"
                title="Cerrar"
              >
                <ChevronRight className="w-5 h-5 rotate-180" />
              </button>

              <div className="flex items-center gap-2 mb-4 border-b border-slate-800 pb-3">
                <Info className="w-5 h-5 text-blue-400" />
                <h2 className="font-semibold text-lg">Especificaciones Técnicas</h2>
              </div>
              
              <div className="space-y-3">
                {stats.map((stat, i) => (
                  <div key={i} className="group flex flex-col gap-1 p-2 rounded-lg hover:bg-slate-900 transition-colors">
                    <span className="text-xs text-slate-500 uppercase font-medium">{stat.label}</span>
                    <div className="flex items-center justify-between">
                      <span className={`text-sm ${!isProposed ? 'text-blue-400 font-bold' : 'text-slate-500'}`}>
                        {stat.current}
                      </span>
                      <ChevronRight className="w-3 h-3 text-slate-600" />
                      <span className={`text-sm ${isProposed ? 'text-emerald-400 font-bold underline' : 'text-slate-500'}`}>
                        {stat.proposed}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-4 border-t border-slate-800">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-2">
                  <Maximize2 className="w-4 h-4" /> DIMENSIONES RECINTO
                </div>
                <div className="text-sm font-mono text-slate-400">
                  23,00m x 11,14m x 6,90m
                </div>
              </div>
            </div>

            {/* Change Highlights */}
            <AnimatePresence mode="wait">
              {isProposed && (
                <motion.div 
                  initial={{ x: 100, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: 100, opacity: 0 }}
                  className="pointer-events-auto bg-emerald-950/80 backdrop-blur-md p-4 rounded-xl border border-emerald-500/50 shadow-lg"
                >
                  <div className="flex items-center gap-2 text-emerald-400 mb-2">
                    <ArrowUp className="w-5 h-5" />
                    <span className="font-bold text-sm">RESUMEN DE MODIFICACIÓN</span>
                  </div>
                  <ul className="text-xs space-y-2 text-emerald-100">
                    <li className="flex justify-between">
                      <span>Elevación Carrilera:</span>
                      <span className="font-bold text-white">+1,20 m</span>
                    </li>
                    <li className="flex justify-between">
                      <span>Elevación Paredes:</span>
                      <span className="font-bold text-white">+40 cm</span>
                    </li>
                    <li className="flex justify-between">
                      <span>Incremento Volumen:</span>
                      <span className="font-bold text-white">~27% Est.</span>
                    </li>
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Watermark / Legend */}
      <footer className="absolute bottom-6 left-6 z-10 pointer-events-none">
        <div className="flex gap-4">
          <div className="flex items-center gap-2 bg-slate-950/50 px-3 py-1.5 rounded-full border border-slate-700/50">
            <div className="w-3 h-3 rounded-full bg-blue-500" />
            <span className="text-[10px] uppercase font-bold tracking-widest">Salmuera</span>
          </div>
          <div className="flex items-center gap-2 bg-slate-950/50 px-3 py-1.5 rounded-full border border-slate-700/50">
            <div className="w-3 h-3 rounded-full bg-yellow-500" />
            <span className="text-[10px] uppercase font-bold tracking-widest">Puente Grúa</span>
          </div>
        </div>
      </footer>

      {/* Navigation Help */}
      <div className="absolute bottom-6 right-6 z-10 text-[10px] text-slate-500 flex items-center gap-4 uppercase font-bold tracking-tighter">
        <span>Click y arrastrar para rotar</span>
        <span>Scroll para zoom</span>
      </div>
    </div>
  );
}
