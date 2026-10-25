import type { Plugin } from 'vite'
import { Converter } from 'opencc-js/cn2t'
import { messages } from '../src/locales/messages.ts'

/** Compile only the UI catalog to Traditional Chinese. No full OpenCC dictionary
 * or translation service is needed in the browser, including offline builds. */
export function traditionalUiPlugin(): Plugin {
  const name = 'virtual:traditional-ui'
  return {
    name: 'flamescion-traditional-ui',
    resolveId(id) { if (id === name) return '\0' + name },
    load(id) {
      if (id !== '\0' + name) return
      const convert = Converter({ from: 'cn', to: 'tw' })
      return `export default ${JSON.stringify(Object.fromEntries(Object.keys(messages).map(key => [key, convert(key)])))}`
    },
  }
}
