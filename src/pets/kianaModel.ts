import { loadPmxModel } from './pmxModel'

// Bundled with the site at the user's explicit request; author credits remain in the pet panel.
export const loadKiana = (signal: AbortSignal) => loadPmxModel({
  url: '/pet-assets/qkiana/model.pmx',
  textures: ['body.png', 'eyes.jpg', 'skin.jpg', 'blue.tga', 'blush.tga'].map(name => `/pet-assets/qkiana/${name}`),
  morphs: ['まばたき', '笑い', '微笑', 'あ', 'にこり', 'ｶﾏﾎﾞｺ目'],
}, signal)
