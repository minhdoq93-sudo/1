// Vỏ ứng dụng máy tính bản HD. Tệp trò chơi được phục vụ qua giao thức riêng game:// để nạp được ảnh và mô hình lớn.
const { app, BrowserWindow, Menu, ipcMain, shell, protocol, net } = require('electron');
const path = require('path'), { pathToFileURL } = require('url');
const ROOT = path.join(__dirname, 'app');

protocol.registerSchemesAsPrivileged([{ scheme: 'game', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);
app.commandLine.appendSwitch('force_high_performance_gpu');   // máy có hai card thì dùng card rời
app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
if (!app.requestSingleInstanceLock()) app.quit();

let win;
const toggleFull = () => win && win.setFullScreen(!win.isFullScreen());

app.whenReady().then(() => {
  protocol.handle('game', req => {
    const rel = decodeURIComponent(new URL(req.url).pathname).replace(/^\/+/, '') || 'index.html', file = path.normalize(path.join(ROOT, rel));
    if (file !== ROOT && !file.startsWith(ROOT + path.sep)) return new Response('', { status: 403 });
    return net.fetch(pathToFileURL(file).toString());
  });
  Menu.setApplicationMenu(null);
  win = new BrowserWindow({
    width: 1280, height: 760, minWidth: 800, minHeight: 480, show: false, backgroundColor: '#1c2450', title: 'Gánh Qua Đèo HD', icon: path.join(ROOT, 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, backgroundThrottling: true },
  });
  win.once('ready-to-show', () => { win.maximize(); win.show(); });
  win.webContents.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && (i.key === 'F11' || (i.alt && i.key === 'Enter'))) { toggleFull(); e.preventDefault(); } });
  win.webContents.on('will-navigate', e => e.preventDefault());
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.loadURL('game://app/index.html');
});
ipcMain.on('full', toggleFull);
ipcMain.on('quit', () => win && win.close());
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.on('window-all-closed', () => app.quit());
