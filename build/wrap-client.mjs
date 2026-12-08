import { readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

/**
 * Wrap a CJS bundle in the DSH client module loader handoff.
 * @param {{ id: string, raw: string, css: string }} input
 * @returns {string}
 */
export function wrapClient({ id, raw, css }) {
  return `window.__ModuleLoader__.load({id:${JSON.stringify(id)},factory:require=>{var module={exports:{}};var exports=module.exports;${raw}
return module.exports},meta:()=>({stylesheets:{"src/client/page.css":{text:()=>${JSON.stringify(css)}}}})});\n`
}

const isMain = process.argv[1] !== undefined
  && pathToFileURL(process.argv[1]).href === import.meta.url

if (isMain) {
  const root = join(dirname(fileURLToPath(import.meta.url)), '..')
  const manifest = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'))
  const raw = await readFile(join(root, 'lib', 'client.raw.js'), 'utf8')
  const css = await readFile(join(root, 'lib', 'client.css'), 'utf8')
  const output = wrapClient({ id: manifest.name, raw, css })
  await writeFile(join(root, 'lib', 'client.js'), output)
  console.log(`wrapped lib/client.js for ${manifest.name}`)
}
