const path = require('node:path')
const { app, BrowserWindow, ipcMain, screen } = require('electron')
let win, prior
app.whenReady().then(async () => {
  win = new BrowserWindow({
    width: 972,
    height: 562,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    resizable: false,
    show: false,
    hasShadow: false,
    webPreferences: {
      backgroundThrottling: false,
      preload: path.join(__dirname, 'preload.js'),
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
    },
  })
  let lastPosition = win.getPosition(),
    lastMove = 0
  win.on('move', () => {
    const [x, y] = win.getPosition(),
      now = performance.now()
    const dx = x - lastPosition[0],
      dy = y - lastPosition[1],
      dt = now - lastMove
    lastPosition = [x, y]
    lastMove = now
    if (prior || win.isMinimized() || dt > 110 || !(dx || dy)) return
    win.webContents.send('motion', dx, dy, Math.max(5, dt))
  })
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  win.webContents.on('will-navigate', (e) => e.preventDefault())
  ipcMain.on('desktop', (e, action) => {
    if (e.sender !== win.webContents) return
    if (action === 'close') win.close()
    if (action === 'min') win.minimize()
    if (action === 'intro' && !prior) {
      prior = win.getBounds()
      win.setIgnoreMouseEvents(true)
      win.setBounds(screen.getDisplayMatching(prior).bounds)
    }
    if (action === 'return' && prior) {
      win.setBounds(prior)
      win.setIgnoreMouseEvents(false)
      prior = null
    }
  })
  win.on('minimize', () => win.webContents.send('pause', true))
  win.on('restore', () => win.webContents.send('pause', false))
  win.once('ready-to-show', () => win.show())
  await win.loadFile(path.join(__dirname, 'index.html'))
})
app.on('window-all-closed', () => app.quit())
