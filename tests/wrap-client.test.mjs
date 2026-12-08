import { describe, expect, it } from 'vitest'
import { wrapClient } from '../build/wrap-client.mjs'

describe('wrapClient', () => {
  it('wraps a CJS bundle in the DSH module loader handoff', () => {
    const output = wrapClient({
      id: 'dsh-trade-flow',
      raw: 'module.exports = { ok: true }',
      css: '.tf-page{color:#1C2528}',
    })

    expect(output).toContain('window.__ModuleLoader__.load')
    expect(output).toContain('dsh-trade-flow')
    expect(output).toContain('module.exports = { ok: true }')
    expect(output).toContain('.tf-page{color:#1C2528}')
    expect(output).toContain('stylesheets')
  })

  it('returns a factory that exposes module.exports', () => {
    const output = wrapClient({
      id: 'dsh-trade-flow',
      raw: 'module.exports = { value: 42 }',
      css: '',
    })

    expect(output).toContain('return module.exports')
  })

  it('executes the handoff and exposes factory/meta', () => {
    const output = wrapClient({
      id: 'dsh-trade-flow',
      raw: 'module.exports = { ok: 1 } // tail',
      css: '.x{color:red}',
    })

    let entry
    const window = {
      __ModuleLoader__: {
        load: value => { entry = value },
      },
    }

    new Function('window', output)(window)

    expect(entry.id).toBe('dsh-trade-flow')
    expect(entry.factory(() => ({}))).toEqual({ ok: 1 })
    expect(entry.meta().stylesheets['src/client/page.css'].text()).toBe('.x{color:red}')
  })
})
