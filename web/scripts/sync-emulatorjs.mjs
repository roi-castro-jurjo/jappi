import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const EMULATORJS_VERSION = '4.2.3'
const DS_CORES = ['melonds', 'desmume']
const TARGET_DIR = path.resolve(import.meta.dirname, '..', 'public', 'emulatorjs')
const VERSION_MARKER = path.join(TARGET_DIR, '.synced-version')
const FILE_LIST_API = 'https://data.jsdelivr.com/v1/packages/npm'
const FILE_CDN = 'https://cdn.jsdelivr.net/npm'

const sources = [
  {
    packageName: '@emulatorjs/emulatorjs',
    includes: (file) => file.startsWith('/data/') && !file.startsWith('/data/cores/'),
    destination: (file) => file.slice('/data/'.length),
  },
  ...DS_CORES.map((core) => ({
    packageName: `@emulatorjs/core-${core}`,
    includes: (file) => file.endsWith('.data') || file.startsWith('/reports/'),
    destination: (file) => `cores${file}`,
  })),
]

const markerContent = `${EMULATORJS_VERSION} ${DS_CORES.join(',')}`

async function isUpToDate() {
  const marker = await readFile(VERSION_MARKER, 'utf8').catch(() => '')
  return marker === markerContent
}

async function listPackageFiles(packageName) {
  const response = await fetch(`${FILE_LIST_API}/${packageName}@${EMULATORJS_VERSION}?structure=flat`)
  if (!response.ok) throw new Error(`No se pudo listar ${packageName}: ${response.status}`)
  const { files } = await response.json()
  return files.map((file) => file.name)
}

async function download(packageName, file, destination) {
  const response = await fetch(`${FILE_CDN}/${packageName}@${EMULATORJS_VERSION}${file}`)
  if (!response.ok) throw new Error(`No se pudo descargar ${packageName}${file}: ${response.status}`)
  const outputPath = path.join(TARGET_DIR, destination)
  await mkdir(path.dirname(outputPath), { recursive: true })
  await writeFile(outputPath, Buffer.from(await response.arrayBuffer()))
}

async function syncSource({ packageName, includes, destination }) {
  const files = (await listPackageFiles(packageName)).filter(includes)
  await Promise.all(files.map((file) => download(packageName, file, destination(file))))
  console.log(`${packageName}@${EMULATORJS_VERSION}: ${files.length} archivos`)
}

if (await isUpToDate()) process.exit(0)
for (const source of sources) await syncSource(source)
await writeFile(VERSION_MARKER, markerContent)
