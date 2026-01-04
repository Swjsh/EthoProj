import { app, BrowserWindow, Tray, Menu, screen, ipcMain } from 'electron';
import * as path from 'path';
import { exec } from 'child_process';
import { CodebaseAnalyzer } from './analyzers/CodebaseAnalyzer';
import { MetricsCollector } from './analyzers/MetricsCollector';
import { RalphOrchestrator } from './analyzers/RalphOrchestrator';

let mainWindow: BrowserWindow | null = null;
let tray: Tray | null = null;
let codebaseAnalyzer: CodebaseAnalyzer;
let metricsCollector: MetricsCollector;
let ralphOrchestrator: RalphOrchestrator;

const DEFAULT_WIDTH = 1400;
const DEFAULT_HEIGHT = 900;
const MIN_WIDTH = 1000;
const MIN_HEIGHT = 700;

function createWindow() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;

  // Center the window on screen
  const x = Math.floor((width - DEFAULT_WIDTH) / 2);
  const y = Math.floor((height - DEFAULT_HEIGHT) / 2);

  mainWindow = new BrowserWindow({
    width: DEFAULT_WIDTH,
    height: DEFAULT_HEIGHT,
    minWidth: MIN_WIDTH,
    minHeight: MIN_HEIGHT,
    x,
    y,
    frame: true,
    transparent: false,
    alwaysOnTop: false,
    skipTaskbar: false,
    resizable: true,
    backgroundColor: '#0a0a0f',
    title: 'AI Command Center',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer/index.html'));

  // Open DevTools in development
  if (process.env.NODE_ENV === 'development') {
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  return mainWindow;
}

function createTray() {
  // Create a native image for the tray icon
  // For now, we'll use the default electron icon or skip if not available
  try {
    const { nativeImage } = require('electron');
    const icon = nativeImage.createEmpty();
    tray = new Tray(icon);
  } catch (error) {
    console.warn('Could not create tray icon:', error);
    return;
  }

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Show Command Center',
      click: () => {
        if (mainWindow) {
          mainWindow.show();
          mainWindow.focus();
        } else {
          createWindow();
        }
      },
    },
    {
      label: 'Hide',
      click: () => {
        if (mainWindow) {
          mainWindow.hide();
        }
      },
    },
    { type: 'separator' },
    {
      label: 'Analyze Codebase',
      click: () => {
        if (codebaseAnalyzer) {
          codebaseAnalyzer.startAnalysis();
        }
      },
    },
    {
      label: 'Export Metrics',
      click: () => {
        if (metricsCollector) {
          metricsCollector.exportMetrics();
        }
      },
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => {
        app.quit();
      },
    },
  ]);

  tray.setToolTip('AI Command Center');
  tray.setContextMenu(contextMenu);

  tray.on('click', () => {
    if (mainWindow) {
      if (mainWindow.isVisible()) {
        mainWindow.hide();
      } else {
        mainWindow.show();
        mainWindow.focus();
      }
    } else {
      createWindow();
    }
  });
}

function initializeServices() {
  // Initialize analyzers and services
  const workspaceRoot = process.cwd();

  codebaseAnalyzer = new CodebaseAnalyzer(workspaceRoot);
  metricsCollector = new MetricsCollector();
  ralphOrchestrator = new RalphOrchestrator();

  // Set up IPC handlers
  ipcMain.handle('get-metrics', async () => {
    return metricsCollector.getMetrics();
  });

  ipcMain.handle('get-codebase-stats', async () => {
    return codebaseAnalyzer.getStats();
  });

  ipcMain.handle('get-ralph-status', async () => {
    return ralphOrchestrator.getStatus();
  });

  ipcMain.handle('start-analysis', async () => {
    return codebaseAnalyzer.startAnalysis();
  });

  ipcMain.handle('export-metrics', async (_, format: string) => {
    return metricsCollector.exportMetrics(format);
  });

  ipcMain.handle('get-lessons-learned', async () => {
    return ralphOrchestrator.getLessonsLearned();
  });

  ipcMain.handle('save-lesson', async (_, lesson: any) => {
    return ralphOrchestrator.saveLesson(lesson);
  });

  // Keyboard input handler for claptrap auto-clicker
  // Uses native Windows keyboard simulation via PowerShell to send keys to focused window
  ipcMain.handle('send-keyboard-input', async (_, key: string) => {
    return new Promise<boolean>((resolve) => {
      try {
        // Sanitize the key for PowerShell
        const sanitizedKey = key.replace(/["'`$]/g, '');

        // Use PowerShell to send keystroke to the active window
        const psScript = `
          Add-Type -AssemblyName System.Windows.Forms
          [System.Windows.Forms.SendKeys]::SendWait("${sanitizedKey}")
        `;

        exec(`powershell -Command "${psScript.replace(/"/g, '\"').replace(/\n/g, ' ')}"`, (error, stdout, stderr) => {
          if (error) {
            console.error(`[ClapTrap IPC] PowerShell error:`, error);
            resolve(false);
          } else {
            console.log(`[ClapTrap IPC] Sent native keyboard input: ${key}`);
            resolve(true);
          }
        });
      } catch (error) {
        console.error('[ClapTrap IPC] Error sending keyboard input:', error);
        resolve(false);
      }
    });
  });

  // Start real-time monitoring
  codebaseAnalyzer.startWatching();
  metricsCollector.startTracking();
}

app.whenReady().then(() => {
  createWindow();
  createTray();
  initializeServices();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  // Don't quit on window close, keep running in tray
  if (process.platform !== 'darwin') {
    // On macOS, keep the app running even when all windows are closed
  }
});

app.on('before-quit', () => {
  // Cleanup
  if (codebaseAnalyzer) {
    codebaseAnalyzer.stopWatching();
  }
  if (metricsCollector) {
    metricsCollector.stopTracking();
  }
});
