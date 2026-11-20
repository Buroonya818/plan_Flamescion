import type { AppData, Program, SchoolInfo } from '../types'
import { configFor } from './customization'
import { parseSchoolInfo } from './schools'

export type ProgramTagKind = 'priority' | 'difficulty'
export function updateProgramTag(data: AppData, id: string, kind: ProgramTagKind, tagId: string): AppData {
  const program = data.programs.find(p => p.id === id), config = configFor(data)
  const tag = config[kind].find(tag => tag.id === tagId)
  if (!program || !tag) throw new Error('专业或标签已变化，请重新选择。')
  if ((kind === 'priority' ? program.priority : program.difficultyCode) === tagId) return data
  const updatedAt = new Date().toISOString()
  const change = kind === 'priority' ? { priority: tag.id } : { difficultyCode: tag.id, difficulty: tag.label }
  return { ...data, schemaVersion: 2, customization: config, updatedAt, programs: data.programs.map(p => p.id === id ? { ...p, ...change, updatedAt } : p) }
}

export function schoolsFor(data: AppData): SchoolInfo[] {
  const schools = new Map((data.schools ?? []).map(s => [s.name, { ...s }]))
  for (const p of data.programs) if (!schools.has(p.school)) schools.set(p.school, { name: p.school, code: p.schoolCode })
  return [...schools.values()]
}

/** School groups follow their lowest serial; empty schools remain at the end. */
export function programGroups(data: AppData): { school: SchoolInfo; programs: Program[] }[] {
  return schoolsFor(data).map(school => ({ school, programs: data.programs.filter(p => p.school === school.name).sort((a, b) => a.serial - b.serial) }))
    .sort((a, b) => (a.programs[0]?.serial ?? Infinity) - (b.programs[0]?.serial ?? Infinity))
}

export function configureSchool(data: AppData, previous: string | null, school: SchoolInfo): AppData {
  if (!school.name.trim() || school.name.length > 200 || !school.code.trim() || school.code.length > 100) throw new Error('院校名称和简称不能为空或超长。')
  school = parseSchoolInfo(school)
  const schools = schoolsFor(data)
  if (previous !== null && !schools.some(s => s.name === previous)) throw new Error('院校配置无效。')
  if (schools.some(s => s.name === school.name && s.name !== previous)) throw new Error('院校名称已存在，请选择该院校，不要重复创建。')
  if (previous === school.name && schools.some(s => JSON.stringify(parseSchoolInfo(s)) === JSON.stringify(school)) && data.programs.filter(p => p.school === previous).every(p => p.schoolCode === school.code)) return data
  const updatedAt = new Date().toISOString()
  return { ...data, schools: previous === null ? [...schools, school] : schools.map(s => s.name === previous ? school : s), programs: data.programs.map(p => p.school === previous && (p.school !== school.name || p.schoolCode !== school.code) ? { ...p, school: school.name, schoolCode: school.code, updatedAt } : p) }
}
