import React, { useState, useCallback } from 'react';
import { CommandStatus, LogEntry, McpCommand } from './types';
import { parseNaturalLanguageCommand } from './services/geminiService';
import VoiceInterface from './components/VoiceInterface';
import TerminalLog from './components/TerminalLog';
import HardwareMonitor from './components/HardwareMonitor';

const App: React.FC = () => {
  const [status, setStatus] = useState<CommandStatus>(CommandStatus.IDLE);
  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: 'init-1',
      timestamp: new Date().toLocaleTimeString(),
      type: 'info',
      message: 'System Initialized. Gemini 2.5 Flash Connected.',
    },
    {
      id: 'init-2',
      timestamp: new Date().toLocaleTimeString(),
      type: 'info',
      message: 'MCP Bridge Active. Listening on port 3000.',
    }
  ]);

  const addLog = (type: LogEntry['type'], message: string, detail?: string) => {
    setLogs(prev => [...prev, {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toLocaleTimeString(),
      type,
      message,
      detail
    }]);
  };

  const handleTranscript = useCallback(async (text: string) => {
    if (!text.trim()) return;

    setStatus(CommandStatus.PROCESSING);
    addLog('info', `Voice Input Received`, `"${text}"`);

    try {
      // 1. Parse with Gemini
      const command: McpCommand = await parseNaturalLanguageCommand(text);
      
      addLog('command', `Executing Tool: ${command.tool}`, JSON.stringify(command.parameters));
      setStatus(CommandStatus.EXECUTING);

      // 2. Simulate Execution Delay (Hardware visual effect)
      setTimeout(() => {
        addLog('success', `Action Completed: ${command.description}`);
        setStatus(CommandStatus.SUCCESS);
        
        // Reset to IDLE after a short delay
        setTimeout(() => setStatus(CommandStatus.IDLE), 1500);
      }, 1200);

    } catch (error) {
      console.error(error);
      addLog('error', 'Failed to interpret command', error instanceof Error ? error.message : 'Unknown error');
      setStatus(CommandStatus.ERROR);
      setTimeout(() => setStatus(CommandStatus.IDLE), 2000);
    }
  }, []);

  return (
    <div className="min-h-screen bg-cyber-900 text-gray-100 font-sans p-4 md:p-8 flex items-center justify-center">
      
      {/* Main Container Grid */}
      <div className="max-w-7xl w-full grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Header / Title Area */}
        <div className="lg:col-span-12 flex justify-between items-end border-b border-cyber-700 pb-4 mb-2">
          <div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-500 uppercase">
              Windows Agent
            </h1>
            <p className="text-sm text-cyber-accent font-mono mt-1">
              MODEL CONTEXT PROTOCOL // INTERFACE V1.0
            </p>
          </div>
          <div className="hidden md:block text-right">
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              <span className="text-xs font-mono text-green-500">SYSTEM ONLINE</span>
            </div>
            <div className="text-xs text-gray-500 font-mono">
              LATENCY: 12ms // PACKETS: OK
            </div>
          </div>
        </div>

        {/* Left Column: Voice & Hardware */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Voice Input Card */}
          <div className="bg-cyber-800/80 rounded-xl border border-cyan-900/50 p-6 shadow-[0_0_20px_rgba(6,182,212,0.1)] relative overflow-hidden">
             {/* Decorative Corner */}
             <div className="absolute top-0 right-0 w-16 h-16 border-t-2 border-r-2 border-cyan-500/30 rounded-tr-xl"></div>
             
             <h2 className="text-lg font-bold text-gray-200 mb-2 flex items-center">
               <svg className="w-5 h-5 mr-2 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
               </svg>
               Operator Input
             </h2>
             <VoiceInterface status={status} onTranscript={handleTranscript} />
          </div>

          {/* Hardware Stats */}
          <HardwareMonitor />

          {/* Quick Actions Grid (Demo Shortcuts) */}
          <div className="bg-cyber-800/50 border border-cyber-700 p-4 rounded-lg">
            <h3 className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-3">Quick Overrides</h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                'Open Dashboard', 
                'Login Admin', 
                'Launch Calculator', 
                'System Sleep'
              ].map((action) => (
                <button
                  key={action}
                  onClick={() => handleTranscript(action)}
                  className="bg-cyber-700 hover:bg-cyber-600 text-cyan-100 text-xs font-mono py-2 px-3 rounded border border-cyber-600 transition-colors text-left truncate"
                >
                  &gt; {action}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Terminal / Output */}
        <div className="lg:col-span-8 flex flex-col h-[600px] lg:h-auto">
          <TerminalLog logs={logs} />
          
          {/* Footer Info */}
          <div className="mt-4 flex justify-between items-center text-xs font-mono text-gray-600">
            <div>SESSION_ID: {Math.random().toString(36).substr(2, 9).toUpperCase()}</div>
            <div>SECURE CONNECTION // TLS 1.3</div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default App;