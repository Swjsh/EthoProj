import { contextBridge, ipcRenderer } from 'electron';

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('api', {
  // Keyboard input for claptrap auto-clicker
  sendKeyboardInput: (key: string) => ipcRenderer.invoke('send-keyboard-input', key),

  // Metrics
  getMetrics: () => ipcRenderer.invoke('get-metrics'),
  getCodebaseStats: () => ipcRenderer.invoke('get-codebase-stats'),

  // Ralph Orchestrator
  getRalphStatus: () => ipcRenderer.invoke('get-ralph-status'),
  getLessonsLearned: () => ipcRenderer.invoke('get-lessons-learned'),
  saveLesson: (lesson: any) => ipcRenderer.invoke('save-lesson', lesson),

  // Actions
  startAnalysis: () => ipcRenderer.invoke('start-analysis'),
  exportMetrics: (format: string) => ipcRenderer.invoke('export-metrics', format),

  // Event listeners
  onMetricsUpdate: (callback: (data: any) => void) => {
    ipcRenderer.on('metrics-update', (_, data) => callback(data));
  },
  onCodebaseUpdate: (callback: (data: any) => void) => {
    ipcRenderer.on('codebase-update', (_, data) => callback(data));
  },
  onRalphUpdate: (callback: (data: any) => void) => {
    ipcRenderer.on('ralph-update', (_, data) => callback(data));
  },
});

// Type declaration for TypeScript
declare global {
  interface Window {
    api: {
      sendKeyboardInput: (key: string) => Promise<boolean>;
      getMetrics: () => Promise<any>;
      getCodebaseStats: () => Promise<any>;
      getRalphStatus: () => Promise<any>;
      getLessonsLearned: () => Promise<any>;
      saveLesson: (lesson: any) => Promise<void>;
      startAnalysis: () => Promise<void>;
      exportMetrics: (format: string) => Promise<void>;
      onMetricsUpdate: (callback: (data: any) => void) => void;
      onCodebaseUpdate: (callback: (data: any) => void) => void;
      onRalphUpdate: (callback: (data: any) => void) => void;
    };
  }
}
