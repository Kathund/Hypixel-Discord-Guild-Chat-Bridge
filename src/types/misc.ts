import type { ChalkInstance } from 'chalk';

declare global {
  export interface Console {
    discord: (message: string) => void;
    minecraft: (message: string) => void;
    scripts: (message: string) => void;
    plugins: (message: string) => void;
    other: (message: string) => void;
  }
}

export interface LogData {
  level: string;
  background: ChalkInstance;
  color: ChalkInstance;
}

export type TemplatePrimitive = string | number | boolean | null | undefined;

export type LifecycleState = 'idle' | 'starting' | 'running' | 'stopping';
