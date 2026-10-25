import { afterEach, describe, expect, it, vi } from 'vitest'
import { CHANNEL_KEY, CloudError, cloudRequest, initialCloudMode, parseSnapshot } from './cloud'
import { createInitialData } from './domain'

afterEach(() => vi.unstubAllGlobals())
describe('云端客户端边界', () => {
  it('公网忽略本地离线偏好并强制云端，回环地址才允许保留旧离线副本', () => {
    vi.stubGlobal('localStorage', { getItem: () => 'local' })
    vi.stubGlobal('window', { location: { hostname: 'kiana-planflamescion-applymaster.netlify.app' } })
    expect(initialCloudMode()).toBe(true)
    vi.stubGlobal('window', { location: { hostname: '127.0.0.1' } })
    expect(initialCloudMode()).toBe(false)
    vi.stubGlobal('localStorage', { getItem: (key: string) => key === CHANNEL_KEY ? 'cloud' : null })
    expect(initialCloudMode()).toBe(true)
  })
  it('快照先校验数据和版本，不接纳空白／无版本的假响应', () => {
    expect(() => parseSnapshot({ data: createInitialData(), revision: '' })).toThrow('版本')
    const data = createInitialData(); data.programs.pop()
    expect(() => parseSnapshot({ data, revision: 'x' })).toThrow('完整')
  })
  it('网络失败不回退本地，API 错误和静态 HTML 返回中文部署指引', async () => {
    vi.stubGlobal('fetch', async () => { throw new Error('offline') })
    await expect(cloudRequest('save', 'PUT', {})).rejects.toThrow('不会改为离线保存')
    vi.stubGlobal('fetch', async () => new Response('<html></html>', { status: 200 }))
    await expect(cloudRequest('status')).rejects.toThrow('Netlify Functions')
    vi.stubGlobal('fetch', async () => Response.json({ error: 'another device' }, { status: 409 }))
    await expect(cloudRequest('save', 'PUT', {})).rejects.toBeInstanceOf(CloudError)
  })
})
