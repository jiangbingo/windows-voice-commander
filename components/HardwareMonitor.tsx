import React, { useEffect, useState } from 'react';
import { HardwareStats } from '../types';

const HardwareMonitor: React.FC = () => {
  const [stats, setStats] = useState<HardwareStats>({
    cpu: 12,
    memory: 24,
    network: 5,
    gpu: 8
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setStats({
        cpu: Math.min(100, Math.max(5, stats.cpu + (Math.random() * 10 - 5))),
        memory: Math.min(100, Math.max(20, stats.memory + (Math.random() * 4 - 2))),
        network: Math.min(100, Math.max(0, Math.random() * 50)),
        gpu: Math.min(100, Math.max(0, stats.gpu + (Math.random() * 15 - 7.5))),
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [stats]);

  const renderBar = (label: string, value: number, color: string) => (
    <div className="mb-4">
      <div className="flex justify-between text-xs font-mono text-gray-400 mb-1">
        <span>{label}</span>
        <span>{Math.round(value)}%</span>
      </div>
      <div className="h-1.5 w-full bg-gray-800 rounded-full overflow-hidden">
        <div 
          className={`h-full transition-all duration-500 ease-out ${color}`} 
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );

  return (
    <div className="bg-cyber-800/50 border border-cyber-700 p-4 rounded-lg backdrop-blur-sm">
      <h3 className="text-cyber-accent text-xs font-bold uppercase tracking-widest mb-4 flex items-center">
        <span className="w-2 h-2 bg-cyber-accent rounded-full mr-2 animate-pulse"></span>
        System Resources
      </h3>
      {renderBar('CPU CORES', stats.cpu, 'bg-cyan-500')}
      {renderBar('MEMORY', stats.memory, 'bg-purple-500')}
      {renderBar('GPU COMPUTE', stats.gpu, 'bg-emerald-500')}
      {renderBar('NET I/O', stats.network, 'bg-amber-500')}
      
      <div className="mt-4 pt-4 border-t border-cyber-700 flex justify-between text-[10px] text-gray-500 font-mono">
        <span>MCP-AGENT-V2.1</span>
        <span>ONLINE</span>
      </div>
    </div>
  );
};

export default HardwareMonitor;