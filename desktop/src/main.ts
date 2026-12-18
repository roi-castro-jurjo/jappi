import { existsSync, mkdirSync } from 'node:fs'
import path from 'node:path'
import { app, BrowserWindow, Menu, shell } from 'electron'

const APP_PORT = 18787
const WINDOW_SIZE = { width: 1440, height: 900, minWidth: 1024, minHeight: 640 }
const WINDOW_BACKGROUND = '#cfe3f7'

function webDir(): string {
  return app.isPackaged ? path.join(process.resourcesPath, 'web') : path.join(app.getAppPath(), '..', 'web', 'dist')
}

function dictionaryFile(): string {
  return app.isPackaged
    ? path.join(process.resourcesPath, 'dictionary.jsonl.gz')
    : path.join(app.getAppPath(), '..', 'server', 'dictionary', 'dictionary.jsonl.gz')
}

function windowIcon(): string {
  return app.isPackaged ? path.join(process.resourcesPath, 'icon.png') : path.join(app.getAppPath(), 'build', 'icon.png')
}

function prepareServerEnvironment() {
  const dataDir = app.getPath('userData')
  const romsDir = path.join(app.getPath('documents'), 'Jappi', 'roms')
  mkdirSync(romsDir, { recursive: true })
  process.env.JAPPI_DATA_DIR = dataDir
  process.env.JAPPI_ROMS_DIR = romsDir
  process.env.JAPPI_DICTIONARY_FILE = dictionaryFile()
  const settingsFile = path.join(dataDir, 'settings.env')
  if (existsSync(settingsFile)) process.loadEnvFile(settingsFile)
}

function isAppUrl(url: string): boolean {
  return new URL(url).origin === `http://127.0.0.1:${APP_PORT}`
}

function openExternally(url: string) {
  if (/^https?:\/\//.test(url)) void shell.openExternal(url)
}

function createWindow(): BrowserWindow {
  const window = new BrowserWindow({
    ...WINDOW_SIZE,
    title: 'Jappi',
    icon: windowIcon(),
    backgroundColor: WINDOW_BACKGROUND,
    autoHideMenuBar: true,
    show: false,
    webPreferences: { contextIsolation: true, sandbox: true },
  })
  window.once('ready-to-show', () => window.show())
  window.webContents.setWindowOpenHandler(({ url }) => {
    openExternally(url)
    return { action: 'deny' }
  })
  window.webContents.on('will-navigate', (event, url) => {
    if (isAppUrl(url)) return
    event.preventDefault()
    openExternally(url)
  })
  void window.loadURL(`http://127.0.0.1:${APP_PORT}`)
  return window
}

function focus(window: BrowserWindow) {
  if (window.isMinimized()) window.restore()
  window.focus()
}

async function launch() {
  prepareServerEnvironment()
  const { startServer } = await import('../../server/src/server.ts')
  await startServer({ port: APP_PORT, webDir: webDir() })
  if (process.platform !== 'darwin') Menu.setApplicationMenu(null)
  const window = createWindow()
  app.on('second-instance', () => focus(window))
}

if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  app.on('window-all-closed', () => app.quit())
  void app.whenReady().then(launch)
}
