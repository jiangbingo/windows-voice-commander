export enum CommandStatus {
  IDLE = 'IDLE',
  LISTENING = 'LISTENING',
  PROCESSING = 'PROCESSING',
  EXECUTING = 'EXECUTING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export interface McpCommand {
  tool: string;
  parameters: Record<string, any>;
  description: string;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'command';
  message: string;
  detail?: string;
}

export interface HardwareStats {
  cpu: number;
  memory: number;
  network: number;
  gpu: number;
}
