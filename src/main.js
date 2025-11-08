const { app, BrowserWindow, ipcMain, screen, desktopCapturer } = require('electron');
const path = require('path');
const fs = require('fs');
const ActivityTracker = require('./tracker/activityTracker');
const WebsiteBlocker = require('./blocker/websiteBlocker');
const ScreenRecorder = require('./recorder/screenRecorder');

let mainWindow;
let activityTracker;
let websiteBlocker;
let screenRecorder;

// Data directory
const dataDir = path.join(app.getPath('userData'), 'tracking-data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      enableRemoteModule: true
    },
    icon: path.join(__dirname, '../assets/icon.png')
  });

  mainWindow.loadFile('src/renderer/index.html');

  // Open DevTools in development
  if (process.argv.includes('--dev')) {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  // Initialize trackers
  activityTracker = new ActivityTracker(dataDir);
  websiteBlocker = new WebsiteBlocker(dataDir);
  screenRecorder = new ScreenRecorder(dataDir);

  // Start tracking on app ready
  activityTracker.start();
  websiteBlocker.start();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('will-quit', () => {
  // Stop all trackers
  if (activityTracker) activityTracker.stop();
  if (websiteBlocker) websiteBlocker.stop();
  if (screenRecorder) screenRecorder.stop();
});

// IPC Handlers
ipcMain.handle('get-activity-stats', async () => {
  return activityTracker.getStats();
});

ipcMain.handle('get-blocked-sites', async () => {
  return websiteBlocker.getBlockedSites();
});

ipcMain.handle('add-blocked-site', async (event, site) => {
  return websiteBlocker.addBlockedSite(site);
});

ipcMain.handle('remove-blocked-site', async (event, site) => {
  return websiteBlocker.removeBlockedSite(site);
});

ipcMain.handle('start-recording', async () => {
  return screenRecorder.startRecording();
});

ipcMain.handle('stop-recording', async () => {
  return screenRecorder.stopRecording();
});

ipcMain.handle('get-recording-status', async () => {
  return screenRecorder.getStatus();
});

ipcMain.handle('get-today-activity', async () => {
  return activityTracker.getTodayActivity();
});

ipcMain.handle('export-data', async (event, format) => {
  return activityTracker.exportData(format);
});

ipcMain.handle('get-desktop-sources', async () => {
  const sources = await desktopCapturer.getSources({ 
    types: ['screen'],
    thumbnailSize: { width: 1920, height: 1080 }
  });
  return sources;
});

ipcMain.handle('get-recordings', async () => {
  return screenRecorder.getRecordings();
});

ipcMain.handle('get-screenshots', async () => {
  return screenRecorder.getScreenshots();
});
