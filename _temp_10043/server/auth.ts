import type { Repository } from '../../server/repository'
import { ACCOUNTS_KEY, ACCOUNT_COOKIE } from '../../server/accounts'
import { digest } from './crypto'

/** Read-only reuse of the existing platform principal. Never accepts a mode/share cookie. */
export async function isOperator(request: Request, accounts: Repository, now: number): Promise<boolean> {
  const token = request.headers.get('cookie')?.split(';').map(value => value.trim()).find(value => value.startsWith(ACCOUNT_COOKIE + '='))?.slice(ACCOUNT_COOKIE.length + 1)
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return false
  const control = (await accounts.read(ACCOUNTS_KEY))?.data as { version?: unknown; operator?: { epoch?: unknown } } | undefined
  const session = (await accounts.read('account-sessions/' + digest(token)))?.data as { role?: unknown; epoch?: unknown; expires?: unknown } | undefined
  return control?.version === 1 && typeof control.operator?.epoch === 'string' && session?.role === 'operator' && session.epoch === control.operator.epoch && typeof session.expires === 'number' && Number.isFinite(session.expires) && session.expires > now
}
