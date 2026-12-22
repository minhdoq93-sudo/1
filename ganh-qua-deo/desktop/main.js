// Vỏ ứng dụng máy tính: mở trò chơi trong một cửa sổ riêng, không cần mạng.
const { app, BrowserWindow, Menu, ipcMain, shell } = require('electron');
const path = require('path');

app.commandLine.appendSwitch('force_high_performance_gpu');   // laptop hai card thì dùng card mạnh
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
if (!app.requestSingleInstanceLock()) app.quit();

let win;
const toggleFull = () => win && win.setFullScreen(!win.isFullScreen());

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  win = new BrowserWindow({
    width: 1280, height: 760, minWidth: 640, minHeight: 420, show: false, backgroundColor: '#1c2450', title: 'Gánh Qua Đèo', icon: path.join(__dirname, 'app', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false },
  });
  win.once('ready-to-show', () => { win.maximize(); win.show(); });
  win.webContents.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && (i.key === 'F11' || (i.alt && i.key === 'Enter'))) { toggleFull(); e.preventDefault(); } });
  win.webContents.on('will-navigate', e => e.preventDefault());
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.loadFile(path.join(__dirname, 'app', 'index.html'));
});
ipcMain.on('full', toggleFull);
ipcMain.on('quit', () => win && win.close());
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.on('window-all-closed', () => app.quit());
