#!/usr/bin/env node
/**
 * Rebuild assets/east-asia.pmtiles from a Protomaps daily build.
 *
 * The PMTiles Go CLI is required (`pmtiles` on PATH, or PMTILES_BIN pointing
 * at the executable). The generated archive is committed so normal builds do
 * not need network access or the CLI.
 */
import { createHash } from 'node:crypto'
import { readFileSync, statSync, writeFileSync, mkdirSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { dirname, join, relative } from 'node:path'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const assetDir = join(root, 'assets')
const output = join(assetDir, 'east-asia.pmtiles')
const metaFile = join(assetDir, 'east-asia.meta.json')
const source = process.env.PROTOMAPS_URL ?? 'https://build.protomaps.com/20261206.pmtiles'
const bbox = process.env.MAP_BBOX ?? '105,20,135,45'
const maxzoom = process.env.MAP_MAXZOOM ?? '8'
const pmtilesBin = process.env.PMTILES_BIN ?? 'pmtiles'
const metaOnly = process.argv.includes('--meta-only')

mkdirSync(assetDir, { recursive: true })

if (!metaOnly) {
  const result = spawnSync(pmtilesBin, [
    'extract',
    source,
    output,
    `--bbox=${bbox}`,
    `--maxzoom=${maxzoom}`,
  ], { stdio: 'inherit' })
  if (result.error !== undefined) {
    console.error(`Unable to run "${pmtilesBin}": ${result.error.message}`)
    console.error('Install go-pmtiles or set PMTILES_BIN to the executable.')
    process.exit(1)
  }
  if (result.status !== 0) process.exit(result.status ?? 1)
}

const stat = statSync(output)
const bytes = readFileSync(output)
const sha256 = createHash('sha256').update(bytes).digest('hex')
const meta = {
  format: 'pmtiles',
  file: relative(root, output).replaceAll('\\', '/'),
  source,
  attribution: '© OpenStreetMap contributors (ODbL) · Protomaps Basemap',
  license: 'ODbL-1.0',
  bbox: bbox.split(',').map(value => Number(value)),
  minzoom: 0,
  maxzoom: Number(maxzoom),
  bytes: stat.size,
  sha256,
  layers: ['earth', 'water', 'landcover', 'landuse', 'roads', 'boundaries', 'places', 'pois'],
  note: 'Internal business schematic; not for navigation. Review boundary presentation before public release.',
}
writeFileSync(metaFile, `${JSON.stringify(meta, null, 2)}\n`)
console.log(`Wrote ${relative(root, output)} (${(stat.size / 1024 / 1024).toFixed(1)} MB, sha256 ${sha256.slice(0, 12)}…)`)
console.log(`Wrote ${relative(root, metaFile)}`)
