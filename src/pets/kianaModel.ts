import { loadPmxModel } from './pmxModel'

// Runtime loopback route only: licensed source files are deliberately absent from Git/dist.
export const loadKiana = (signal: AbortSignal) => loadPmxModel({
  url: '/pet-assets/qkiana/model.pmx',
  textures: ['body.png', 'eyes.jpg', 'skin.jpg', 'blue.tga', 'blush.tga'].map(name => `/pet-assets/qkiana/${name}`),
  morphs: ['まばたき', '笑い', '微笑', 'あ', 'にこり', 'ｶﾏﾎﾞｺ目'],
}, signal)
