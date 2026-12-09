import type { MemoryRepository } from './testing'
import { ACCOUNTS_KEY } from './accounts'
import { protectQuestions, type AccountSecret } from './recovery'

/** Synthetic inputs for isolated tests only, never used by the Function. */
export const questions = [0,1,2].map(i => ({ question:`Fixture prompt ${i+1}?`, answer:`Fixture answer ${i+1}` }))
let derived: ReturnType<typeof protectQuestions> | undefined
/** Old regression suites exercise already-enrolled accounts. Migration itself is covered separately. */
export async function enrolledFixture(repo: MemoryRepository) {
  const entry = (await repo.read(ACCOUNTS_KEY))!, doc = entry.data as { operator: AccountSecret; users: AccountSecret[] }
  const recovery = await (derived ??= protectQuestions(questions))
  for (const principal of [doc.operator,...doc.users]) principal.recovery = recovery
  if (!(await repo.write(ACCOUNTS_KEY,doc,entry.etag)).modified) throw new Error('fixture conflict')
}
