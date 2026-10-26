import { loadPmxModel } from './pmxModel'

export const loadFocalors = (signal: AbortSignal) => loadPmxModel({
  url: new URL('../../Pets/Fukaluosi/芙卡洛斯.pmx', import.meta.url).href,
  textures: [
    new URL('../../Pets/Fukaluosi/Texture2D/Avatar_Girl_Sword_Funingna_Tex_Face_Diffuse.png', import.meta.url).href,
    new URL('../../Pets/Fukaluosi/Texture2D/Avatar_Girl_Undefined_Xguniang_Tex_Body_Diffuse.png', import.meta.url).href,
    new URL('../../Pets/Fukaluosi/Texture2D/Avatar_Girl_Undefined_Xguniang_Tex_Hair_Diffuse.png', import.meta.url).href,
  ],
  morphs: ['にこり', 'まばたき', '笑い', 'あ', '腰を隠す'],
}, signal)
