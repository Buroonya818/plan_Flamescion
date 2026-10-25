import { randomBytes } from 'node:crypto'

// Run manually by the owner. Does not save a secret in any project file or deploy it.
console.log('在 Netlify → Project configuration → Environment variables 中创建：')
console.log('Key: CLOUD_SETUP_TOKEN')
console.log(`Value: ${randomBytes(32).toString('hex')}`)
console.log('选择 Functions 作用域及 Production 环境后重新部署；迁移完成可删除此变量。')
console.log('这是站点初始化令牌，不是管理员密码。不要放入 VITE_*、Git、静态网页或聊天记录。')
