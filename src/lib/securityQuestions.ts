/** Only prompts are public. Never put answers in app data, browser storage or backups. */
export const QUESTION_EXAMPLES = [
  '你给第一本日记起了什么名字？', '你会给想象中的小岛取什么名字？', '你给自己的旅行清单取了什么名字？',
  '你想为虚构的书店取什么名字？', '你会用哪句话提醒未来的自己？', '你想给一颗星星起什么名字？',
] as const
export interface QuestionInput { question: string; answer: string }
export const freshQuestions = (): QuestionInput[] => QUESTION_EXAMPLES.slice(0,3).map(question => ({ question, answer: '' }))
export const QUESTION_ERROR = '请填写三个不同的安保问题，并为每题填写答案。'
export const VIEWER_COLLISION = '登录密码不能与查看密码相同，请另设登录密码。'
export const LEGACY_COLLISION = '原登录密码与查看密码相同。请验证原档案管理员密码，并设置不同的新登录密码。'
export const NEEDS_QUESTIONS = '请先设置三个安保问题，再继续使用账号。'
