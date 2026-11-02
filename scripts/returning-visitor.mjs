import { readFile } from 'node:fs/promises'
const { version } = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
/** Preview regressions use returning visitors; fresh release notices are tested separately. */
export async function returningVisitor(target) {
  await target.addInitScript(version => localStorage.setItem('flamescion.release.seen.v1', version), version)
}
