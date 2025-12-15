import React, { useEffect, useRef } from 'react';
import { LogEntry } from '../types';

interface TerminalLogProps {
  logs: LogEntry[];
}

const TerminalLog: React.FC<TerminalLogProps> = ({ logs }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="h-full flex flex-col bg-black border border-cyber-700 rounded-lg overflow-hidden font-mono text-sm relative shadow-[0_0_15px_rgba(0,0,0,0.5)]">
      {/* Header */}
      <div className="bg-cyber-800 px-3 py-2 border-b border-cyber-700 flex items-center justify-between">
        <span className="text-gray-400 text-xs">CMD.EXE - MCP BRIDGE</span>
        <div className="flex space-x-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500/50"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-green-500/50"></div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2 relative">
         {/* Scanline effect overlay */}
         <div className="absolute inset-0 pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-5"></div>
        
        {logs.length === 0 && (
          <div className="text-gray-600 italic">Waiting for input stream...</div>
        )}

        {logs.map((log) => (
          <div key={log.id} className="animate-fade-in-up">
            <span className="text-gray-500 mr-2">[{log.timestamp}]</span>
            {log.type === 'command' && <span className="text-cyan-400 font-bold mr-2">&gt;&gt;</span>}
            {log.type === 'success' && <span className="text-emerald-500 font-bold mr-2">✔</span>}
            {log.type === 'error' && <span className="text-red-500 font-bold mr-2">✖</span>}
            {log.type === 'warning' && <span className="text-amber-500 font-bold mr-2">⚠</span>}
            
            <span className={`
              ${log.type === 'command' ? 'text-cyan-200' : ''}
              ${log.type === 'success' ? 'text-emerald-200' : ''}
              ${log.type === 'error' ? 'text-red-300' : ''}
              ${log.type === 'info' ? 'text-gray-300' : ''}
            `}>
              {log.message}
            </span>
            
            {log.detail && (
              <div className="ml-16 mt-1 text-xs text-gray-500 border-l border-gray-700 pl-2">
                {log.detail}
              </div>
            )}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
};

export default TerminalLog;