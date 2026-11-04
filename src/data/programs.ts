import type { Priority, ProgramInfo } from '../types'

// 与 programs.xlsx / Sheet3 的原始序号对应。1–20 官网链接沿用规划，21–22 来自 Excel G 列；未在线核验。
const rows: [string, string, string, Priority, string, string][] = [
  ['NUS国大', '计算机硕士-信息系统分支', 'Master of Computing (Information Systems Specialisation)', 'A', 'A2偏冲刺++', 'https://www.comp.nus.edu.sg/programmes/pg/mis/'],
  ['NUS国大', '科学人工智能理学硕士', 'MSc in AI for Science', 'C', 'B2匹配偏冲+', 'https://www.physics.nus.edu.sg/student/msc-ai-for-science/'],
  ['NUS国大', '理学硕士（人工智能与创新）', 'MSc (Artificial Intelligence &Innovation)', 'D', 'C3稳妥匹配+', 'https://scale.nus.edu.sg/programmes/graduate/msc-(artificial-intelligence-innovation)'],
  ['NUS国大', '工业系统工程', 'Master of Science (Industrial and Systems Engineering)', 'D', 'C4稳妥匹配', 'https://cde.nus.edu.sg/isem/graduate/coursework/masters-of-science-industrial-and-systems-engineering-programme/'],
  ['NTU南大', '人工智能理学硕士', 'Master of Science in Artificial Intelligence (MSAI)', 'A', 'A2偏冲刺++', 'https://www.ntu.edu.sg/education/graduate-programme/master-of-science-in-artificial-intelligence'],
  ['NTU南大', '数据科学理学硕士', 'Master of Science in Data Science (MSDS)', 'B', 'B1匹配偏冲++', 'https://www.ntu.edu.sg/education/graduate-programme/master-of-science-in-data-science-(msds)'],
  ['NTU南大', '分析学理学硕士', 'MSc in Analytics', 'C', 'C2稳妥匹配++', 'https://www.ntu.edu.sg/spms/about-us/mathematics/grad/msc-in-analytics'],
  ['NTU南大', '企业人工智能理学硕士', 'Master of Science in Enterprise Artificial Intelligence', 'E', 'D稳妥', 'https://www.ntu.edu.sg/education/graduate-programme/master-of-science-in-enterprise-artificial-intelligence'],
  ['CUHK中大', '信息工程理学', 'MSc in Information Engineering', 'B', 'B3匹配偏冲', 'https://www.gs.cuhk.edu.hk/programmes/engineering/msc-information-engineering'],
  ['CUHK中大', '科学人工智能理学硕士', 'MSc in Artificial Intelligence for Science', 'D', 'C1匹配', 'https://www.gs.cuhk.edu.hk/admissions/programme/science#msc-in-artificial-intelligence-for-science'],
  ['CUHK中大', '信息科学与科技管理理学硕士', 'MSc in Information Science and Technology Management', 'E', 'C4稳妥匹配', 'https://masters.bschool.cuhk.edu.hk/programmes/mscistm/'],
  ['HKUST科大', '信息科技理学', 'Master of Science in Information Technology', 'B', 'B2匹配偏冲+', 'https://prog-crs.hkust.edu.hk/pgprog/2026-27/msc-it'],
  ['HKUST科大', '设计智能工程硕士', 'Master of Engineering in Design Intelligence', 'D', 'C4稳妥匹配', 'https://isd.hkust.edu.hk/academics/meng-in-design-intel/'],
  ['HKUST科大', '理學碩士 ( 資訊系統管理學 )', 'Master of Science Program in Information Systems Management', 'E', 'C4稳妥匹配', 'https://prog-crs.hkust.edu.hk/pgprog/2025-26/msc-ism'],
  ['HKUST科大', '理學碩士 ( 人工智能與創業 )', 'Master of Engineering Program in AI and Entrepreneurship', 'A', 'B3匹配偏冲', 'https://prog-crs.hkust.edu.hk/pgprog/2025-26/msc-aie'],
  ['HKU港大', '商业人工智能硕士', 'Master of Artificial Intelligence in Business', 'E', 'C3稳妥匹配+', 'https://masters.hkubs.hku.hk/our-programmes/master-of-artificial-intelligence-in-business/'],
  ['IC帝国', '人工智能应用与创新理学硕士', 'MSc Artificial Intelligence Applications and Innovation', 'B', 'A1冲刺', 'https://www.imperial.ac.uk/study/courses/postgraduate-taught/applications-innovation/'],
  ['IC帝国', '应用计算科学与工程理学硕士', 'MSc Applied Computational Science and Engineering', 'C', 'B1匹配偏冲++', 'https://www.imperial.ac.uk/study/courses/postgraduate-taught/applied-computational-science/'],
  ['UCL伦敦', '集成机器学习系统理学硕士', 'Integrated Machine Learning Systems MSc', 'A', 'A3偏冲刺+', 'https://www.ucl.ac.uk/prospective-students/graduate/taught-degrees/integrated-machine-learning-systems-msc'],
  ['UCL伦敦', '新兴数字技术理学硕士', 'Emerging Digital Technologies MSc', 'E', 'C0匹配+', 'https://www.ucl.ac.uk/prospective-students/graduate/taught-degrees/emerging-digital-technologies-msc'],
  ['UoE爱丁堡', '人工智能理学硕士', 'Artificial Intelligence MSc', 'E', 'C0匹配+', 'https://study.ed.ac.uk/programmes/postgraduate-taught/107-artificial-intelligence'],
  ['UoE爱丁堡', '计算机科学理学硕士', 'Computer Science MSc', 'E', 'C0匹配+', 'https://study.ed.ac.uk/programmes/postgraduate-taught/110-computer-science'],
]

const schools: Record<string, string> = {
  NUS国大: '新加坡国立大学', NTU南大: '南洋理工大学', CUHK中大: '香港中文大学',
  HKUST科大: '香港科技大学', HKU港大: '香港大学', IC帝国: '帝国理工学院', UCL伦敦: '伦敦大学学院',
  UoE爱丁堡: '爱丁堡大学',
}

export const difficultyCode = (value: unknown) => value === 'D' ? 'D1' : value
export const difficultyLabel = (value: unknown) => value === 'D稳妥' ? 'D1稳妥' : value

export const PROGRAMS: readonly ProgramInfo[] = rows.map(([schoolCode, nameZh, nameEn, priority, originalDifficulty, url], index) => {
  const difficulty = difficultyLabel(originalDifficulty) as string
  return {
  id: `program-${String(index + 1).padStart(3, '0')}`,
  serial: index + 1,
  school: schools[schoolCode], schoolCode, nameZh, nameEn, priority, difficulty, url,
  difficultyCode: difficulty.match(/^[A-Z]+\d*/)?.[0] ?? '',
}})

export const PRIORITY_COLORS: Record<Priority, string> = {
  A: '#28F8C2', B: '#00B0F0', C: '#92D050', D: '#FFFF00', E: 'transparent',
}

export const DIFFICULTY_COLORS: Record<string, string> = {
  A0: '#26365F', A1: '#7030A0', A2: '#C00000', A3: '#FF0000', B1: '#FFC000', B2: '#FFFF00', B3: '#FFFF00',
  C0: '#92D050', C1: '#92D050', C2: '#00B050', C3: '#00B050', C4: '#00B050', D1: '#00B0F0', D2: '#66CFE3', D3: '#C3EDF5',
}

export const DIFFICULTY_LABELS: Record<string, string> = {
  ...Object.fromEntries(PROGRAMS.map(program => [program.difficultyCode, program.difficulty])),
  A0: 'A0 彩票',
  D1: 'D1稳妥', D2: 'D2稳妥偏保', D3: 'D3保底',
}
