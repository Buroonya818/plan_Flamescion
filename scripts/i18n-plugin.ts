import type { Plugin } from 'vite'
import { Converter } from 'opencc-js/cn2t'
import { messages } from '../src/locales/messages.ts'

/** Compile one UI dictionary per language. No full multilingual catalog, OpenCC
 * dictionary or translation service needs to load with the default Chinese UI. */
export function traditionalUiPlugin(): Plugin {
  const names = ['virtual:ui-locale-zh-TW', 'virtual:ui-locale-en', 'virtual:ui-locale-ja', 'virtual:ui-locale-de']
  return {
    name: 'flamescion-traditional-ui',
    resolveId(id) { if (names.includes(id)) return '\0' + id },
    load(id) {
      if (!names.some(name => id === '\0' + name)) return
      if (id === '\0virtual:ui-locale-zh-TW') {
        const convert = Converter({ from: 'cn', to: 'tw' })
        return `export default ${JSON.stringify(Object.fromEntries(Object.keys(messages).map(key => [key, convert(key)])))}`
      }
      const column = id.endsWith('-en') ? 0 : id.endsWith('-ja') ? 1 : 2
      return `export default ${JSON.stringify(Object.fromEntries(Object.entries(messages).map(([key, row]) => [key, row[column]])))}`
    },
  }
}
