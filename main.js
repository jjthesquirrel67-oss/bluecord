const { app, BrowserWindow, session, shell, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const { autoUpdater } = require('electron-updater');

let mainWindow;
let updateCheckTimer;
let updatePromptOpen = false;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 900,
    minHeight: 620,
    backgroundColor: '#140903',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://') || url.startsWith('mailto:')) shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.loadFile(path.join(__dirname, 'app', 'index.html'));
  mainWindow.on('closed', () => { mainWindow = null; });
}

function updatesAreConfigured() {
  if (!app.isPackaged) return false;
  const updateConfig = path.join(process.resourcesPath, 'app-update.yml');
  if (!fs.existsSync(updateConfig)) return false;
  try {
    const contents = fs.readFileSync(updateConfig, 'utf8');
    return !contents.includes('YOUR_GITHUB_USERNAME') && !contents.includes('YOUR_GITHUB_REPOSITORY');
  } catch {
    return false;
  }
}

function setupAutoUpdates() {
  if (!updatesAreConfigured()) {
    console.log('[Bluecord updater] Not configured yet. Set the GitHub owner/repository in package.json and rebuild.');
    return;
  }

  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;

  autoUpdater.on('checking-for-update', () => console.log('[Bluecord updater] Checking for updates...'));
  autoUpdater.on('update-available', (info) => {
    console.log(`[Bluecord updater] Update ${info.version} available; downloading in background.`);
  });
  autoUpdater.on('update-not-available', () => console.log('[Bluecord updater] Bluecord is up to date.'));
  autoUpdater.on('download-progress', (progress) => {
    console.log(`[Bluecord updater] Download ${Math.round(progress.percent)}%`);
  });
  autoUpdater.on('error', (error) => {
    console.error('[Bluecord updater] Update error:', error);
  });
  autoUpdater.on('update-downloaded', async (info) => {
    if (updatePromptOpen) return;
    updatePromptOpen = true;
    const result = await dialog.showMessageBox(mainWindow, {
      type: 'info',
      buttons: ['Restart now', 'Later'],
      defaultId: 0,
      cancelId: 1,
      title: 'Bluecord update ready',
      message: `Bluecord ${info.version} has been downloaded.`,
      detail: 'Restart Bluecord to finish installing the update. You do not need to download or reinstall it manually.'
    });
    updatePromptOpen = false;
    if (result.response === 0) autoUpdater.quitAndInstall();
  });

  // Check shortly after launch, then every six hours while Bluecord is open.
  setTimeout(() => autoUpdater.checkForUpdates().catch((error) => console.error('[Bluecord updater]', error)), 10000);
  updateCheckTimer = setInterval(() => {
    autoUpdater.checkForUpdates().catch((error) => console.error('[Bluecord updater]', error));
  }, 6 * 60 * 60 * 1000);
}

app.whenReady().then(() => {
  const ses = session.defaultSession;
  ses.setPermissionRequestHandler((_webContents, permission, callback) => {
    const allowed = ['media', 'display-capture', 'notifications'];
    callback(allowed.includes(permission));
  });
  ses.setPermissionCheckHandler((_webContents, permission) => {
    return ['media', 'display-capture', 'notifications'].includes(permission);
  });
  createWindow();
  setupAutoUpdates();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('before-quit', () => {
  if (updateCheckTimer) clearInterval(updateCheckTimer);
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
