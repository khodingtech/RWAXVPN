import { contextBridge, ipcRenderer, shell } from 'electron';

// Security context bridging
contextBridge.exposeInMainWorld('rwaxvpn', {
  // File system operations
  getAppDataPath: () => ipcRenderer.invoke('get-app-data-path'),
  
  // External URL handling
  openExternal: (url: string) => shell.openExternal(url),
  
  // Dialog operations
  showOpenDialog: (options: any) => ipcRenderer.invoke('show-open-dialog', options),
  showSaveDialog: (options: any) => ipcRenderer.invoke('show-save-dialog', options),
  showMessageBox: (options: any) => ipcRenderer.invoke('show-message-box', options),
  
  // Network operations
  pingServer: async (url: string, timeout: number = 5000) => {
    return new Promise<boolean>((resolve) => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);
      
      fetch(url, { signal: controller.signal })
        .then(() => resolve(true))
        .catch(() => resolve(false))
        .finally(() => clearTimeout(timeoutId));
    });
  }
});

// Console redirection for debugging
if (process.env.NODE_ENV === 'development') {
  const originalConsoleLog = console.log;
  console.log = (...args) => {
    originalConsoleLog(...args);
    ipcRenderer.send('console-log', args);
  };
}
