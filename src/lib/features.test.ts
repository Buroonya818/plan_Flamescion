import { describe, expect, it } from 'vitest'
import type { StageKey } from '../types'
import { clearApplicationProgress, createInitialData, emptyProgress, filterPrograms, formatUpdatedAt, movePin, parseBackup, sortPrograms, updateProgress } from './domain'
import { AUTH_KEY, createCredential, readCredential, verifyPassword } from './auth'

describe('各环节状态优先级', () => {
  const cases: [StageKey, (string | null)[]][] = [
    ['ps', ['材料已备全', '材料欠缺', '材料未准备', null]],
    ['application', ['已递交', '计划递交', '未开始', null]],
    ['fee', ['已缴费', '待缴费', null]],
    ['recommendation', ['全部提交', '不需要·需二次确认', '部分提交', '未开始', null]],
    ['admission', ['Offer', 'WL', '等待中', null, '拒信']],
    ['decision', ['已接受', '计划决断', '未开始', null, '已放弃']],
    ['deposit', ['已缴纳', '计划缴纳', '未缴纳', null]],
  ]
  it.each(cases)('%s 按要求从高到低，未设置最低', (stage, expected) => {
    const programs = createInitialData().programs.slice(0, expected.length)
    programs.forEach((program, index) => { program.stages[stage].status = [...expected].reverse()[index] })
    expect(sortPrograms(programs, 'progress').map(program => program.stages[stage].status)).toEqual(expected)
  })
  it('跟进事项不改变主状态排序，同主状态按较早阶段与原序号比较', () => {
    const programs = createInitialData().programs.slice(0, 3)
    programs.forEach((program, index) => { program.stages.admission = { ...program.stages.admission, status: '等待中', admissionEvents: [{ id: 'event', kind: ['补充材料', '面试', '笔试'][index], date: '' }] } })
    expect(sortPrograms(programs, 'progress').map(p => p.serial)).toEqual([1, 2, 3])
    programs[1].stages.ps.status = '材料已备全'
    expect(sortPrograms(programs, 'progress').map(p => p.serial)).toEqual([2, 1, 3])
  })
  it('最远阶段优先，同阶段更靠后的状态优先而非完成环节数量', () => {
    const programs = createInitialData().programs.slice(0, 3)
    programs[0].stages.ps.status = '材料已备全'
    programs[0].stages.application.status = '已递交'
    programs[1].stages.deposit.status = '计划缴纳'
    programs[2].stages.application.status = '计划递交'
    expect(sortPrograms(programs, 'progress').map(p => p.serial)).toEqual([2, 1, 3])
  })
  it('未来阶段的未开始标记不能盖过当前阶段的 Offer 优先级', () => {
    const programs = createInitialData().programs.slice(0, 2)
    programs[0].stages.admission.status = 'WL'
    programs[0].stages.deposit.status = '未缴纳'
    programs[0].stages.decision.status = '未开始'
    programs[1].stages.admission.status = 'Offer'
    expect(sortPrograms(programs, 'progress').map(p => p.serial)).toEqual([2, 1])
  })
  it('正常 > 已放弃 > 拒信，双条件归拒信；清除拒信后仍放弃', () => {
    const programs = createInitialData().programs.slice(0, 4)
    programs[0].stages.admission.status = '拒信'
    programs[0].stages.decision.status = '已放弃'
    programs[0].stages.deposit.status = '已缴纳'
    programs[1].stages.decision.status = '已放弃'
    programs[2].stages.admission.status = '拒信'
    expect(sortPrograms(programs, 'progress').map(p => p.serial)).toEqual([4, 2, 1, 3])
    programs[0].stages.admission.status = null
    expect(sortPrograms(programs, 'progress').map(p => p.serial)).toEqual([4, 1, 2, 3])
    programs[0].stages.decision.status = null
    expect(sortPrograms(programs, 'progress')[0].serial).toBe(1)
  })
})

describe('自定义置顶与安全兼容', () => {
  it('手动置顶顺序覆盖指标和拒信，其余按 A–E；其他排序不受影响', () => {
    const data = createInitialData()
    data.programs[21].stages.admission.status = '拒信'
    const pins = ['program-022', 'program-006']
    expect(sortPrograms(data.programs, 'custom', pins).slice(0, 7).map(p => p.serial)).toEqual([22, 6, 1, 5, 15, 19, 9])
    expect(sortPrograms(data.programs, 'serial', pins).map(p => p.serial)).toEqual(data.programs.map(p => p.serial))
    expect(sortPrograms(data.programs, 'priority', pins)).toEqual(sortPrograms(data.programs, 'custom'))
    expect(sortPrograms(data.programs, 'progress', pins).at(-1)?.serial).toBe(22)
  })
  it('筛选后保留全局置顶相对顺序，移动边界安全且不改输入', () => {
    const data = createInitialData()
    data.programs[5].stages.ps.status = '材料已备全'
    data.programs[21].stages.ps.status = '材料已备全'
    const pins = ['program-022', 'program-001', 'program-006']
    const filtered = filterPrograms(data.programs, { stage: 'ps', status: '材料已备全' })
    expect(sortPrograms(filtered, 'custom', pins).map(p => p.serial)).toEqual([22, 6])
    expect(movePin(pins, 'program-006', -1)).toEqual(['program-022', 'program-006', 'program-001'])
    expect(movePin(pins, 'program-022', -1)).toEqual(pins)
    expect(movePin(pins, 'unknown', 1)).toEqual(pins)
    expect(pins).toEqual(['program-022', 'program-001', 'program-006'])
  })
  it('旧版缺失新增字段无损兼容，读取不伪造修改时间', () => {
    const data = createInitialData()
    const legacy = JSON.parse(JSON.stringify(data))
    delete legacy.pinnedIds; delete legacy.updatedAt
    for (const program of legacy.programs) delete program.updatedAt
    expect(parseBackup(legacy)).toEqual(data)
    legacy.programs = legacy.programs.slice(0, 20)
    expect(parseBackup(legacy)).toEqual(data)
    expect(formatUpdatedAt(null)).toBe('尚无修改记录')
  })
  it('专业变更记录真实时间，重复保存不变；完整备份保留时间与置顶', () => {
    const data = createInitialData('custom')
    const before = Date.now()
    const next = updateProgress(data, 'program-022', 'admission', { ...emptyProgress('admission'), status: 'Offer' })
    expect(Date.parse(next.updatedAt!)).toBeGreaterThanOrEqual(before)
    expect(next.programs[21].updatedAt).toBe(next.updatedAt)
    expect(next.programs[0].updatedAt).toBeNull()
    expect(data.updatedAt).toBeNull()
    expect(updateProgress(next, 'program-022', 'admission', next.programs[21].stages.admission)).toBe(next)
    next.pinnedIds = ['program-022']
    expect(parseBackup(JSON.parse(JSON.stringify(next)))).toEqual(next)
  })
  it('清空保留置顶及指标，实际清除的专业记录时间，不伪造未变专业时间', () => {
    const data = createInitialData('custom')
    data.pinnedIds = ['program-022']
    data.programs[21].stages.ps.status = '材料已备全'
    const cleared = clearApplicationProgress(data)
    expect(cleared.pinnedIds).toEqual(data.pinnedIds)
    expect(cleared.sortMode).toBe('custom')
    expect(cleared.programs[21].stages.ps.status).toBeNull()
    expect(cleared.programs[21].updatedAt).toBe(cleared.updatedAt)
    expect(cleared.programs[0].updatedAt).toBeNull()
    expect(cleared.programs[21].priority).toBe(data.programs[21].priority)
    expect(data.programs[21].stages.ps.status).toBe('材料已备全')
  })
  it.each([null, 'program-001', ['program-999'], ['program-001', 'program-001'], [3]])('拒绝非法置顶列表 %j', pins => {
    expect(() => parseBackup({ ...createInitialData(), pinnedIds: pins })).toThrow('置顶列表')
  })
  it.each(['bad', '', 123, '2026-02-30T00:00:00.000Z', '2026-10-25'])('拒绝非法全局或专业修改时间 %j', time => {
    expect(() => parseBackup({ ...createInitialData(), updatedAt: time })).toThrow('修改时间')
    const data = createInitialData()
    Object.assign(data.programs[0], { updatedAt: time })
    expect(() => parseBackup(data)).toThrow('修改时间')
  })
})

describe('本地密码凭据', () => {
  it('随机盐、无明文、正确密码可验证，错误密码拒绝；凭据不进入备份', async () => {
    const one = await createCredential('only-for-tests')
    const two = await createCredential('only-for-tests')
    expect(one.salt).not.toBe(two.salt)
    expect(JSON.stringify(one)).not.toContain('only-for-tests')
    expect(await verifyPassword('only-for-tests', one)).toBe(true)
    expect(await verifyPassword('incorrect', one)).toBe(false)
    expect(readCredential({ getItem: key => key === AUTH_KEY ? JSON.stringify(one) : null })).toEqual(one)
    expect(JSON.stringify(createInitialData())).not.toContain(one.hash)
  })
  it.each(['', '12345', '      ', 'x'.repeat(257)])('拒绝过短、过长或空白密码', async password => {
    await expect(createCredential(password)).rejects.toThrow('密码需为')
  })
  it('缺失允许首次设置，损坏或读失败必须阻止登录而非自动重置', () => {
    expect(readCredential({ getItem: () => null })).toBeNull()
    for (const raw of ['{bad', 'null', '{}', '{"version":1,"iterations":1}']) expect(() => readCredential({ getItem: () => raw })).toThrow('密码记录')
    expect(() => readCredential({ getItem: () => { throw new Error('blocked') } })).toThrow('blocked')
  })
})

describe('独立录取日期兼容', () => {
  it('旧备份没有录取日期时留空，不挪用计划日期，也不改写原文', () => {
    const legacy = JSON.parse(JSON.stringify(createInitialData()))
    for (const program of legacy.programs) delete program.stages.admission.offerDate
    legacy.programs[0].stages.admission.date = '2026-12-01'
    const raw = JSON.stringify(legacy)
    const parsed = parseBackup(legacy)
    expect(parsed.programs[0].stages.admission.offerDate).toBe('')
    expect(parsed.programs[0].stages.admission.date).toBe('2026-12-01')
    expect(JSON.stringify(legacy)).toBe(raw)
  })
  it('录取日期完整备份往返，非法日期或非录取环节带此字段拒绝', () => {
    const data = createInitialData()
    data.programs[0].stages.admission.offerDate = '2026-10-21'
    expect(parseBackup(JSON.parse(JSON.stringify(data)))).toEqual(data)
    data.programs[0].stages.admission.offerDate = '2026-02-30'
    expect(() => parseBackup(data)).toThrow('录取日期')
    data.programs[0].stages.admission.offerDate = ''
    data.programs[0].stages.ps.offerDate = '2026-10-21'
    expect(() => parseBackup(data)).toThrow('只有录取环节')
  })
})
