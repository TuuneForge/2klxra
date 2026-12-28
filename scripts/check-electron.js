// Some Node/Windows combinations stop extracting Electron before path.txt is written.
// Only repair incomplete Windows x64 installs, using the pinned Electron checksum.
const fs = require('node:fs')
const path = require('node:path')
const { createHash } = require('node:crypto')
const { createRequire } = require('node:module')
const { execFileSync } = require('node:child_process')

async function checkElectron() {
  if (
    process.platform !== 'win32' ||
    process.arch !== 'x64' ||
    process.env.ELECTRON_SKIP_BINARY_DOWNLOAD
  )
    return
  const pkg = require.resolve('electron/package.json')
  const root = path.dirname(pkg)
  const dist = path.join(root, 'dist')
  const marker = path.join(root, 'path.txt')
  const binary = path.join(dist, 'electron.exe')
  if (fs.existsSync(binary) && fs.existsSync(marker)) return
  const { version } = require(pkg)
  const checksums = require(path.join(root, 'checksums.json'))
  const { downloadArtifact } = createRequire(pkg)('@electron/get')
  const zip = await downloadArtifact({
    version,
    checksums,
    artifactName: 'electron',
    arch: 'x64',
    platform: 'win32',
    cacheRoot: process.env.electron_config_cache,
  })
  const hash = createHash('sha256')
  for await (const chunk of fs.createReadStream(zip)) hash.update(chunk)
  if (hash.digest('hex') !== checksums['electron-v' + version + '-win32-x64.zip']) {
    throw Error('Electron archive checksum mismatch')
  }
  fs.mkdirSync(dist, { recursive: true })
  execFileSync(path.join(process.env.SystemRoot, 'System32', 'tar.exe'), ['-xf', zip, '-C', dist], {
    windowsHide: true,
  })
  fs.accessSync(binary)
  fs.writeFileSync(marker, 'electron.exe')
}
checkElectron().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
