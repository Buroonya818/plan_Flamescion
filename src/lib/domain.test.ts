import { describe, expect, it } from 'vitest'
import { PROGRAMS, DIFFICULTY_COLORS, PRIORITY_COLORS } from '../data/programs'
import { GLOBAL_TASKS, STAGES } from '../data/stages'
import { STAGE_KEYS } from '../types'
import { compareDifficulty, createInitialData, emptyProgress, filterPrograms, furthestStage, isComplete, isDate, loadData, monthDays, parseBackup, progressError, referenceCny, saveData, sortPrograms, statusCounts, STORAGE_KEY, tasksFor, updateProgress } from './domain'

describe('固定数据与空白初始化', () => {
  it('有 22 个唯一且稳定的专业，序号完整，官网链接有效', () => {
    expect(PROGRAMS).toHaveLength(22)
    expect(new Set(PROGRAMS.map(p => p.id)).size).toBe(PROGRAMS.length)
    expect(PROGRAMS.map(p => p.serial)).toEqual(Array.from({ length: PROGRAMS.length }, (_, i) => i + 1))
    expect(PROGRAMS.every(p => p.url.startsWith('https://') && p.nameEn && p.nameZh && p.school)).toBe(true)
    expect(PROGRAMS[13].nameZh).toBe('理學碩士 ( 資訊系統管理學 )')
    expect(PRIORITY_COLORS.E).toBe('transparent')
    expect(DIFFICULTY_COLORS.A1).toBe('#7030A0')
  })
  it('不创建虚构的状态、日期、金额、汇率或待办，独立初始化', () => {
    const data = createInitialData()
    expect(tasksFor(data.programs)).toEqual([])
    expect(Object.values(data.globals)).toEqual(GLOBAL_TASKS.map(() => false))
    for (const p of data.programs) for (const key of STAGE_KEYS) {
      expect(p.stages[key]).toEqual(emptyProgress(key))
    }
    data.programs[0].stages.ps.note = '独立'
    expect(data.programs[1].stages.ps.note).toBe('')
    expect(createInitialData().programs[0].stages.ps.note).toBe('')
  })
})

describe('排序与固定验收样例', () => {
  const serials = (mode: Parameters<typeof sortPrograms>[1]) => sortPrograms(createInitialData().programs, mode).map(p => p.serial)
  it('优先度 A–E，同值原始序号', () => expect(serials('priority')).toEqual([1,5,15,19,6,9,12,17,2,7,18,3,4,10,13,8,11,14,16,20,21,22]))
  it('难度自然升序，同值原始序号', () => {
    expect(serials('difficulty')).toEqual([17,1,5,19,6,18,2,12,9,15,20,21,22,10,7,3,16,4,11,13,14,8])
    expect(compareDifficulty('A2', 'A10')).toBeLessThan(0)
  })
  it('所有专业未开始时按原序，排序不修改输入', () => {
    const data = createInitialData()
    const before = structuredClone(data)
    sortPrograms(data.programs, 'difficulty')
    expect(data).toEqual(before)
    expect(serials('progress')).toEqual(serials('serial'))
  })
  it('按最远阶段逐级降序，拒信和放弃只在进度模式置底', () => {
    const data = createInitialData()
    data.programs[0].stages.application.status = '已递交'
    data.programs[1].stages.deposit.status = '已缴纳'
    data.programs[2].stages.recommendation.status = '全部提交'
    data.programs[3].stages.admission.status = 'Offer'
    data.programs[4].stages.admission.status = '拒信'
    data.programs[5].stages.decision.status = '已放弃'
    data.programs[4].stages.deposit.status = '已缴纳'
    expect(sortPrograms(data.programs, 'progress').map(p => p.serial)).toEqual([2,4,3,1,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,6,5])
    expect(sortPrograms(data.programs, 'serial').map(p => p.serial)).toEqual(serials('serial'))
    expect(sortPrograms(data.programs, 'priority').map(p => p.serial)).toEqual(serials('priority'))
    expect(sortPrograms(data.programs, 'difficulty').map(p => p.serial)).toEqual(serials('difficulty'))
  })
  it('同时命中两个置底条件时，必须全部解除才恢复', () => {
    const data = createInitialData()
    const p = data.programs[0]
    p.stages.admission.status = '拒信'
    p.stages.decision.status = '已放弃'
    p.stages.deposit.status = '计划缴纳'
    p.stages.admission.status = null
    expect(sortPrograms(data.programs, 'progress').at(-1)?.id).toBe(p.id)
    p.stages.decision.status = null
    expect(sortPrograms(data.programs, 'progress')[0].id).toBe(p.id)
  })
  it('同阶段按状态档位，未开始不贡献阶段，日期金额不推进', () => {
    const data = createInitialData()
    data.programs[0].stages.admission.status = '面试'
    data.programs[1].stages.admission.status = 'Offer'
    data.programs[2].stages.deposit.status = '未缴纳'
    data.programs[2].stages.decision.status = '未开始'
    data.programs[2].stages.application.status = '未开始'
    data.programs[2].stages.recommendation.status = '未开始'
    data.programs[2].stages.ps.date = '2026-11-01'
    expect(furthestStage(data.programs[2])).toBe(0)
    expect(sortPrograms(data.programs, 'progress').slice(0, 2).map(p => p.serial)).toEqual([2,1])
    data.programs[2].stages.fee.status = '待缴费'
    expect(furthestStage(data.programs[2])).toBe(3)
  })
})

describe('待办、全量汇总、筛选和稳定 ID', () => {
  it('同一天按环节逐条统计，完成立即排除，无日期不计', () => {
    const data = createInitialData()
    data.programs[0].stages.ps.date = '2026-11-01'
    data.programs[0].stages.application.date = '2026-11-01'
    data.programs[1].stages.recommendation.date = '2026-11-01'
    data.programs[1].stages.recommendation.status = '不需要·需二次确认'
    expect(tasksFor(data.programs)).toHaveLength(3)
    data.programs[0].stages.ps.status = '材料已备全'
    expect(tasksFor(data.programs)).toHaveLength(2)
    expect(statusCounts(data.programs, 'ps').get(null)).toBe(PROGRAMS.length - 1)
    const filtered = filterPrograms(data.programs, { stage: 'ps', status: '材料已备全' })
    expect(filtered).toHaveLength(1)
    expect(statusCounts(data.programs, 'ps').get(null)).toBe(PROGRAMS.length - 1)
  })
  it('准确区分每类环节的结束状态，不因整行拒信自动结束其他任务', () => {
    for (const stage of STAGES) for (const option of stage.options) expect(isComplete(stage.key, option.value)).toBe(option.complete)
    expect(isComplete('recommendation', '不需要·需二次确认')).toBe(false)
    const data = createInitialData()
    data.programs[0].stages.admission.status = '拒信'
    data.programs[0].stages.ps.date = '2026-11-02'
    expect(tasksFor(data.programs)).toHaveLength(1)
  })
  it('排序后按 ID 只修改目标专业，清空时只影响对应环节', () => {
    const data = createInitialData()
    const target = sortPrograms(data.programs, 'difficulty')[0]
    const progress = { ...emptyProgress('ps'), status: '材料已备全', note: '目标17' }
    const updated = updateProgress(data, target.id, 'ps', progress)
    expect(updated.programs[16].stages.ps.note).toBe('目标17')
    expect(updated.programs[0].stages.ps.status).toBeNull()
    expect(data.programs[16].stages.ps.status).toBeNull()
    expect(() => updateProgress(data, 'unknown', 'ps', progress)).toThrow()
  })
})

describe('日期与金额', () => {
  it('校验真实本地日历日期，月份网格跨年且周一开始', () => {
    expect(isDate('2028-02-29')).toBe(true)
    expect(isDate('2026-02-29')).toBe(false)
    expect(isDate('2026-13-01')).toBe(false)
    expect(monthDays(2026, 0)).toHaveLength(42)
    expect(monthDays(2026, 0)[0].date).toBe('2025-12-29')
  })
  it('实际付款必填但允许合法 0，计划币种与实际独立，外汇不猜测', () => {
    const progress = emptyProgress('fee')
    progress.status = '已缴费'
    expect(progressError('fee', progress)).toContain('实际金额')
    progress.money!.actual = 0
    expect(progressError('fee', progress)).toBeNull()
    progress.money!.actual = -1
    expect(progressError('fee', progress)).toContain('非负')
    progress.money!.planned = 100
    progress.money!.plannedCurrency = 'SGD'
    progress.money!.actual = 100
    progress.money!.actualCurrency = 'GBP'
    expect(referenceCny(progress.money!)).toBeNull()
    progress.money!.exchangeRate = 9.2
    expect(referenceCny(progress.money!)).toBeCloseTo(920)
    progress.money!.actualCurrency = 'CNY'
    expect(referenceCny(progress.money!)).toBe(100)
    expect(progress.money!.plannedCurrency).toBe('SGD')
    progress.money!.exchangeRate = 0
    expect(progressError('fee', progress)).toContain('大于 0')
  })
})

describe('备份与持久化安全', () => {
  it('完整往返，保留金额、缺少项目和排序，旧版缺排序回退', () => {
    const data = createInitialData('difficulty')
    data.programs[0].stages.recommendation.missing = ['WM','校内']
    data.programs[0].stages.fee.money!.plannedCurrency = 'HKD'
    expect(parseBackup(JSON.parse(JSON.stringify(data)))).toEqual(data)
    const old: Record<string, unknown> = structuredClone(data) as unknown as Record<string, unknown>
    delete old.sortMode
    expect(parseBackup(old).sortMode).toBe('serial')
    expect(parseBackup({ ...data, sortMode: 'bad' }).sortMode).toBe('serial')
  })
  it.each(['重复ID','缺少专业','错误指标','错误状态','非法日期','负数金额','非法币种','错误全局任务','付费缺金额','未知版本'])('拒绝 %s，且不修改原数据', kind => {
    const original = createInitialData()
    const data = structuredClone(original)
    if (kind === '重复ID') data.programs[1] = structuredClone(data.programs[0])
    if (kind === '缺少专业') data.programs.pop()
    if (kind === '错误指标') data.programs[0].priority = 'E'
    if (kind === '错误状态') data.programs[0].stages.ps.status = '已递交'
    if (kind === '非法日期') data.programs[0].stages.ps.date = '2026-02-30'
    if (kind === '负数金额') data.programs[0].stages.fee.money!.actual = -2
    if (kind === '非法币种') Object.assign(data.programs[0].stages.fee.money!, { actualCurrency: 'INVALID' })
    if (kind === '错误全局任务') Object.assign(data.globals, { housing: 'true' })
    if (kind === '付费缺金额') data.programs[0].stages.deposit.status = '已缴纳'
    if (kind === '未知版本') Object.assign(data, { schemaVersion: 2 })
    expect(() => parseBackup(data)).toThrow()
    expect(original).toEqual(createInitialData())
  })
  it('损坏存储不自动覆盖，写入失败向调用方抛出', () => {
    const values = new Map([[STORAGE_KEY, '{invalid']])
    const storage = { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value) } }
    expect(loadData(storage).error).not.toBe('')
    expect(values.get(STORAGE_KEY)).toBe('{invalid')
    saveData(storage, createInitialData('progress'))
    expect(loadData(storage).data.sortMode).toBe('progress')
    expect(() => saveData({ setItem: () => { throw new Error('Quota') } }, createInitialData())).toThrow('Quota')
  })
  it('空字符串存档也视为损坏，不能当作首次使用覆盖', () => {
    expect(loadData({ getItem: () => '' }).error).not.toBe('')
    expect(loadData({ getItem: () => '' }).raw).toBe('')
  })
  it('非法结构及重复缺少项不允许通过备份校验', () => {
    const data = createInitialData()
    data.programs[0].stages.recommendation.missing = ['WM','WM']
    expect(() => parseBackup(data)).toThrow('网推缺少项目')
    expect(() => parseBackup(null)).toThrow()
    expect(() => parseBackup([])).toThrow()
    expect(() => parseBackup({ ...createInitialData(), globals: null })).toThrow()
    const missingStages = createInitialData()
    Object.assign(missingStages.programs[0], { stages: {} })
    expect(() => parseBackup(missingStages)).toThrow()
  })
})

describe('新增专业及 20 → 22 无损兼容', () => {
  it('21、22 的学校、中英文名、指标和链接与 Excel 新条目一致', () => {
    expect(PROGRAMS.slice(20).map(p => [p.id,p.serial,p.school,p.schoolCode,p.nameZh,p.nameEn,p.priority,p.difficulty])).toEqual([
      ['program-021',21,'爱丁堡大学','UoE爱丁堡','人工智能理学硕士','Artificial Intelligence MSc','E','C0匹配+'],
      ['program-022',22,'爱丁堡大学','UoE爱丁堡','计算机科学理学硕士','Computer Science MSc','E','C0匹配+'],
    ])
    expect(new Set(PROGRAMS.map(p => p.school)).size).toBe(8)
    expect(PROGRAMS[20].url).toBe('https://study.ed.ac.uk/programmes/postgraduate-taught/107-artificial-intelligence')
    expect(PROGRAMS[21].url).toBe('https://study.ed.ac.uk/programmes/postgraduate-taught/110-computer-science')
    expect(DIFFICULTY_COLORS.C0).toBe('#92D050')
  })
  it('旧 JSON 全量校验后仅补空白专业，保留所有环节数据、金额、全局状态与偏好', () => {
    const old = createInitialData('difficulty')
    old.programs = old.programs.slice(0,20)
    for (const program of old.programs) for (const config of STAGES) {
      const progress = program.stages[config.key]
      progress.status = config.options[0].value
      progress.date = '2026-11-03'
      progress.note = `原有-${program.id}-${config.key}`
      if (config.key === 'recommendation') { progress.status = '部分提交'; progress.missing = ['WM','实习'] }
      if (progress.money) progress.money = {planned:200,plannedCurrency:'SGD',actual:100,actualCurrency:'GBP',exchangeRate:9.2}
    }
    old.globals.housing = true
    old.globals.visa = true
    const before = structuredClone(old)
    old.programs.reverse()
    const upgraded = parseBackup(JSON.parse(JSON.stringify(old)))
    expect(upgraded.programs.slice(0,20)).toEqual(before.programs)
    expect(upgraded.globals).toEqual(before.globals)
    expect(upgraded.sortMode).toBe('difficulty')
    expect(upgraded.programs.slice(20)).toEqual(createInitialData().programs.slice(20))
    expect(old.programs.map(p => p.id)).toEqual(before.programs.map(p => p.id).reverse())
  })
  it('旧 localStorage 读取即显示 22 条，读取不写回原文，下一次保存写出 22 条', () => {
    const old = createInitialData('progress')
    old.programs = old.programs.slice(0,20)
    old.programs[0].stages.ps.note = '已有备注'
    const original = JSON.stringify(old)
    let stored = original
    const storage = {getItem: () => stored,setItem: (_key: string,value: string) => {stored = value}}
    const loaded = loadData(storage)
    expect(loaded.error).toBe('')
    expect(loaded.raw).toBeNull()
    expect(loaded.data.programs).toHaveLength(22)
    expect(stored).toBe(original)
    saveData(storage,loaded.data)
    expect(JSON.parse(stored).programs).toHaveLength(22)
    expect(loadData(storage).data.programs[0].stages.ps.note).toBe('已有备注')
  })
  it('22 条已有数据重复读取和往返不重置新专业，不重复追加', () => {
    const data = createInitialData('priority')
    data.programs[20].stages.ps = {...emptyProgress('ps'),status:'材料已备全',note:'新增21的进度'}
    data.programs[21].stages.deposit = {...emptyProgress('deposit'),status:'已缴纳',money:{planned:500,plannedCurrency:'SGD',actual:100,actualCurrency:'GBP',exchangeRate:9.2}}
    const once = parseBackup(JSON.parse(JSON.stringify(data)))
    expect(parseBackup(once)).toEqual(data)
    expect(once.programs).toHaveLength(22)
    expect(once.programs[20].stages.ps.status).toBe('材料已备全')
    expect(once.programs[21].stages.deposit.money!.actual).toBe(100)
  })
  it.each(['21条','缺旧混新','重复旧ID','未知旧ID','错误旧指标','非法旧日期','非法旧金额'])('兼容升级拒绝 %s，不部分迁移或改写原文', kind => {
    const data = createInitialData()
    const newProgram = data.programs[20]
    data.programs = data.programs.slice(0,kind === '21条' ? 21 : 20)
    if (kind === '缺旧混新') data.programs[19] = newProgram
    if (kind === '重复旧ID') data.programs[19] = structuredClone(data.programs[0])
    if (kind === '未知旧ID') data.programs[19].id = 'program-999'
    if (kind === '错误旧指标') data.programs[0].priority = 'E'
    if (kind === '非法旧日期') data.programs[0].stages.ps.date = '2026-02-30'
    if (kind === '非法旧金额') data.programs[0].stages.fee.money!.actual = -1
    const raw = JSON.stringify(data)
    expect(() => parseBackup(data)).toThrow()
    const loaded = loadData({getItem: () => raw})
    expect(loaded.error).not.toBe('')
    expect(loaded.raw).toBe(raw)
    expect(JSON.stringify(data)).toBe(raw)
  })
  it('旧版缺少排序偏好仍能升级，并恢复默认序号模式', () => {
    const old: Record<string,unknown> = {...createInitialData(),programs:createInitialData().programs.slice(0,20)}
    delete old.sortMode
    expect(parseBackup(old).sortMode).toBe('serial')
    expect(parseBackup(old).programs).toHaveLength(22)
  })
  it('新专业按 ID 独立编辑、计入待办与汇总，原专业不受影响', () => {
    const data = createInitialData()
    const changed = updateProgress(data,'program-021','ps',{...emptyProgress('ps'),status:'材料欠缺',date:'2026-12-01',note:'21待办'})
    expect(tasksFor(changed.programs)).toEqual([{programId:'program-021',stage:'ps',date:'2026-12-01'}])
    expect(statusCounts(changed.programs,'ps').get(null)).toBe(21)
    expect(changed.programs[21].stages.ps).toEqual(emptyProgress('ps'))
    expect(changed.programs.slice(0,20)).toEqual(data.programs.slice(0,20))
    expect(sortPrograms(changed.programs,'progress')[0].id).toBe('program-021')
  })
})
