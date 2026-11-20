import packageInfo from '../package.json' with { type: 'json' }
const { version } = packageInfo

/** Ordinary regressions model returning visitors. Fresh/upgraded notification behavior has dedicated tests. */
export function returningVisitor(origin: string) {
  return { cookies: [], origins: [{ origin, localStorage: [{ name: 'flamescion.release.seen.v1', value: version }, { name: 'flamescion.language.v1', value: 'zh-CN' }] }] }
}
