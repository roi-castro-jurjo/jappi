import { spawn } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import path from 'node:path'

const VOICEVOX_URL = new URL(process.env.VOICEVOX_URL ?? 'http://127.0.0.1:50021')
const STARTUP_TIMEOUT_MS = 60_000
const POLL_INTERVAL_MS = 1_000
const HEALTH_CHECK_TIMEOUT_MS = 1_000

const ENGINE_EXECUTABLE = process.platform === 'win32' ? 'run.exe' : 'run'
const WINGET_PACKAGE_PREFIX = 'HiroshibaKazuyuki.VOICEVOX'

function engineIn(installDir: string): string {
  return path.join(installDir, 'vv-engine', ENGINE_EXECUTABLE)
}

function wingetInstallDirs(localAppData: string): string[] {
  const packagesDir = path.join(localAppData, 'Microsoft', 'WinGet', 'Packages')
  if (!existsSync(packagesDir)) return []
  return readdirSync(packagesDir)
    .filter((name) => name.startsWith(WINGET_PACKAGE_PREFIX))
    .map((name) => path.join(packagesDir, name, 'VOICEVOX'))
}

function windowsInstallDirs(): string[] {
  const localAppData = process.env.LOCALAPPDATA
  if (!localAppData) return []
  return [path.join(localAppData, 'Programs', 'VOICEVOX'), ...wingetInstallDirs(localAppData)]
}

function macInstallDirs(): string[] {
  const bundleResources = path.join('VOICEVOX.app', 'Contents', 'Resources')
  return [path.join('/Applications', bundleResources), path.join(homedir(), 'Applications', bundleResources)]
}

function linuxInstallDirs(): string[] {
  const home = homedir()
  return ['/usr/lib/VOICEVOX', '/opt/VOICEVOX', path.join(home, 'VOICEVOX'), path.join(home, '.voicevox', 'VOICEVOX')]
}

const INSTALL_DIRS_BY_PLATFORM: Partial<Record<NodeJS.Platform, () => string[]>> = {
  win32: windowsInstallDirs,
  darwin: macInstallDirs,
  linux: linuxInstallDirs,
}

function findEnginePath(): string | undefined {
  const installDirs = INSTALL_DIRS_BY_PLATFORM[process.platform]?.() ?? []
  const candidates = [process.env.VOICEVOX_ENGINE_PATH, ...installDirs.map(engineIn)]
  return candidates.find((candidate): candidate is string => candidate !== undefined && existsSync(candidate))
}

function engineUrl(endpoint: string, params: Record<string, string> = {}): string {
  const url = new URL(endpoint, VOICEVOX_URL)
  url.search = new URLSearchParams(params).toString()
  return url.toString()
}

async function isEngineRunning(): Promise<boolean> {
  try {
    const response = await fetch(engineUrl('/version'), { signal: AbortSignal.timeout(HEALTH_CHECK_TIMEOUT_MS) })
    return response.ok
  } catch {
    return false
  }
}

async function waitForEngine(): Promise<boolean> {
  const deadline = Date.now() + STARTUP_TIMEOUT_MS
  while (Date.now() < deadline) {
    if (await isEngineRunning()) return true
    await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS))
  }
  return false
}

function launchEngine(enginePath: string): Promise<boolean> {
  return new Promise((resolve) => {
    const engine = spawn(enginePath, ['--host', VOICEVOX_URL.hostname, '--port', VOICEVOX_URL.port], {
      detached: true,
      stdio: 'ignore',
      windowsHide: true,
    })
    engine.once('error', () => resolve(false))
    engine.once('spawn', () => {
      engine.unref()
      resolve(true)
    })
  })
}

async function startEngine(): Promise<boolean> {
  const enginePath = findEnginePath()
  if (!enginePath) return false
  if (!(await launchEngine(enginePath))) return false
  return waitForEngine()
}

let pendingStartup: Promise<boolean> | null = null

export async function ensureVoicevox(): Promise<boolean> {
  if (await isEngineRunning()) return true
  pendingStartup ??= startEngine().finally(() => {
    pendingStartup = null
  })
  return pendingStartup
}

export interface VoicevoxVoice {
  id: string
  name: string
}

interface VoicevoxSpeaker {
  name: string
  styles: { id: number; name: string }[]
}

export async function listVoices(): Promise<VoicevoxVoice[]> {
  const response = await fetch(engineUrl('/speakers'))
  if (!response.ok) throw new Error(`VOICEVOX speakers responded ${response.status}`)
  const speakers = (await response.json()) as VoicevoxSpeaker[]
  return speakers.flatMap((speaker) =>
    speaker.styles.map((style) => ({ id: String(style.id), name: `${speaker.name} (${style.name})` })),
  )
}

export async function synthesizeSpeech(text: string, speaker: string): Promise<ArrayBuffer> {
  const query = await fetch(engineUrl('/audio_query', { text, speaker }), { method: 'POST' })
  if (!query.ok) throw new Error(`VOICEVOX audio_query responded ${query.status}`)
  const audio = await fetch(engineUrl('/synthesis', { speaker }), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: await query.text(),
  })
  if (!audio.ok) throw new Error(`VOICEVOX synthesis responded ${audio.status}`)
  return audio.arrayBuffer()
}
