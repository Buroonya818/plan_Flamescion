/** Per-tab viewing preference, never a credential or a global access setting. */
export const concealKey = (scope: string) => `flamescion.conceal.v1:${scope}`
export function detailConcealed(scope: string): boolean {
  try { return sessionStorage.getItem(concealKey(scope)) === 'true' } catch { return false }
}
export function rememberConcealed(scope: string, value: boolean) {
  try { if (value) sessionStorage.setItem(concealKey(scope), 'true'); else sessionStorage.removeItem(concealKey(scope)) } catch { /* In-memory preference remains effective in this workspace. */ }
}
