import { app, BrowserWindow, protocol, ipcMain, dialog, shell, systemPreferences } from 'electron';
import path from 'path';
import fs from 'fs';
import { spawn, ChildProcess } from 'child_process';
import * as os from 'os';
import * as net from 'net';

// Background process references
let apiServerProcess: ChildProcess | null = null;
let nodeAgentProcess: ChildProcess | null = null;

// Window references
let mainWindow: BrowserWindow | null = null;
let splashWindow: BrowserWindow | null = null;

// API server configuration
const API_SERVER_PORT = 3000;
const API_SERVER_PATH = path.join(__dirname, '../node-api-server/dist/server.js');

// Node agent configuration
const NODE_AGENT_PATH = path.join(__dirname, '../node-agent/dist/agent.exe');
const NODE_AGENT_CONFIG_PATH = path.join(app.getPath('appData'), 'RWAXVPN', 'config.json');

// App data path
const APP_DATA_PATH = path.join(app.getPath('appData'), 'RWAXVPN');

function createSplashWindow() {
  splashWindow = new BrowserWindow({
    width: 400,
    height: 500,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    backgroundColor: '#0f172a',
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      enableRemoteModule: true
    }
  });

  splashWindow.loadFile(path.join(__dirname, '../renderer/splash.html'));
  
  // Center on screen
  const screens = require('electron').screen.getAllDisplays();
  const primary = screens[0];
  const bounds = primary.bounds;
  splashWindow.setPosition(
    Math.floor(bounds.x + bounds.width / 2 - 200),
    Math.floor(bounds.y + bounds.height / 2 - 250)
  );
}

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 700,
    title: 'RWAXVPN',
    titleBarStyle: 'hiddenInset',
    frame: true,
    backgroundColor: '#0f172a',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      preload: path.join(__dirname, 'preload.js')
    },
    icon: path.join(__dirname, '../resources/icon.ico')
  });

  // Load the renderer
  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }

  // Window event listeners
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  mainWindow.on('minimize', (event) => {
    event.preventDefault();
    mainWindow?.hide();
  });

  mainWindow.on('close', (event) => {
    if (process.platform === 'darwin') {
      event.preventDefault();
      mainWindow?.hide();
    } else {
      app.quit();
    }
  });
}

// API Server management
function startAPIServer() {
  return new Promise<void>((resolve, reject) => {
    // Create API server config
    const apiConfig = {
      port: API_SERVER_PORT,
      nodeEnv: 'production',
      databaseUrl: `sqlite://${path.join(APP_DATA_PATH, 'rwaxvpn.db')}`,
      redisUrl: 'redis://localhost:6379',
      jwtSecret: process.env.JWT_SECRET || 'rwaxvpn-secret-key-2024',
      nodeAgentUrl: 'http://localhost:3002'
    };

    // Ensure app data directory exists
    if (!fs.existsSync(APP_DATA_PATH)) {
      fs.mkdirSync(APP_DATA_PATH, { recursive: true });
    }

    // Write API server config
    fs.writeFileSync(
      path.join(APP_DATA_PATH, 'api-config.json'),
      JSON.stringify(apiConfig, null, 2)
    );

    // Start API server
    apiServerProcess = spawn('node', [API_SERVER_PATH], {
      cwd: path.dirname(API_SERVER_PATH),
      env: { ...process.env, NODE_ENV: 'production' },
      detached: false
    });

    apiServerProcess.stdout.on('data', (data) => {
      console.log(`API Server: ${data}`);
    });

    apiServerProcess.stderr.on('data', (data) => {
      console.error(`API Server Error: ${data}`);
    });

    apiServerProcess.on('close', (code) => {
      console.log(`API Server exited with code ${code}`);
    });

    // Wait for server to be ready
    const checkServerReady = () => {
      const client = net.createConnection({ port: API_SERVER_PORT }, () => {
        client.end();
        console.log('API Server is ready');
        resolve();
      });

      client.on('error', () => {
        setTimeout(checkServerReady, 500);
      });
    };

    setTimeout(checkServerReady, 2000);
  });
}

// Node Agent management
function startNodeAgent() {
  return new Promise<void>((resolve, reject) => {
    if (!fs.existsSync(NODE_AGENT_PATH)) {
      console.log('Node Agent not found, skipping...');
      resolve();
      return;
    }

    // Create node agent config
    const agentConfig = {
      nodeId: 'local-node-01',
      nodeToken: 'local-token-12345',
      apiWsUrl: 'ws://localhost:3001',
      wireGuardIface: 'wg0',
      wireGuardPort: 51820,
      idleExpiryMinutes: 10,
      reportIntervalSec: 60
    };

    // Write agent config
    fs.writeFileSync(
      NODE_AGENT_CONFIG_PATH,
      JSON.stringify(agentConfig, null, 2)
    );

    // Start node agent
    nodeAgentProcess = spawn(NODE_AGENT_PATH, [], {
      cwd: path.dirname(NODE_AGENT_PATH),
      env: { ...process.env },
      detached: false
    });

    nodeAgentProcess.stdout.on('data', (data) => {
      console.log(`Node Agent: ${data}`);
    });

    nodeAgentProcess.stderr.on('data', (data) => {
      console.error(`Node Agent Error: ${data}`);
    });

    nodeAgentProcess.on('close', (code) => {
      console.log(`Node Agent exited with code ${code}`);
    });

    setTimeout(() => {
      console.log('Node Agent started');
      resolve();
    }, 3000);
  });
}

// IPC handlers
ipcMain.handle('get-app-data-path', () => {
  return APP_DATA_PATH;
});

ipcMain.handle('open-external-url', (event, url) => {
  shell.openExternal(url);
});

ipcMain.handle('show-open-dialog', async (event, options) => {
  return dialog.showOpenDialog(mainWindow!, options);
});

ipcMain.handle('show-save-dialog', async (event, options) => {
  return dialog.showSaveDialog(mainWindow!, options);
});

ipcMain.handle('show-message-box', async (event, options) => {
  if (mainWindow) {
    return dialog.showMessageBox(mainWindow, options);
  }
  return { response: 0 };
});

// App lifecycle
app.whenReady().then(async () => {
  // Register custom protocol
  protocol.registerFileProtocol('rwaxvpn', (request, callback) => {
    const url = request.url.replace('rwaxvpn://', '');
    callback({ path: path.join(__dirname, '../renderer', url) });
  });

  // Create splash screen
  createSplashWindow();

  // Show splash for 3 seconds
  setTimeout(() => {
    splashWindow?.close();
    splashWindow = null;
    
    // Create main window
    createMainWindow();
    
    // Start background services
    startAPIServer().then(() => {
      startNodeAgent().then(() => {
        console.log('All services started');
      });
    });

    // On Windows, request administrator privileges for VPN functionality
    if (process.platform === 'win32') {
      // Check if running as admin
      const isAdmin = require('is-admin');
      if (!isAdmin()) {
        // Request admin privileges
        app.requestSingleInstanceLock();
        app.on('second-instance', () => {
          if (mainWindow) {
            if (mainWindow.isMinimized()) mainWindow.restore();
            mainWindow.focus();
          }
        });
      }
    }
  }, 3000);

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  // Clean up background processes
  if (apiServerProcess) {
    apiServerProcess.kill('SIGTERM');
  }
  if (nodeAgentProcess) {
    nodeAgentProcess.kill('SIGTERM');
  }
});
