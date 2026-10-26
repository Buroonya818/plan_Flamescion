import type { PetDefinition } from './types'

/** Add an adapter here to offer another pet; no application data or account API is involved. */
export const PETS: readonly PetDefinition[] = [
  {
    id: 'focalors', name: '芙卡洛斯', tapAction: 'pet',
    actions: [{ id: 'pet', label: '摸摸头', symbol: '♡' }, { id: 'dance', label: '跳支舞', symbol: '♪' }, { id: 'cake', label: '下午茶', symbol: '♧' }, { id: 'applause', label: '为你鼓掌', symbol: '✧' }],
    randomActions: ['cake', 'applause', 'dance'],
    lines: {
      idle: ['聚光灯就位！今天的主角，可是你哦。', '不必一直扮演坚强，休息一会儿也没关系。'],
      pet: ['哼，谢幕前可不许弄乱我的发型……再摸一下也不是不行。', '这份温柔，我就郑重收下啦。'],
      dance: ['那么，请欣赏这一支属于我们的谢幕圆舞曲。'],
      cake: ['蛋糕？咳，我只是替你认真品鉴一下！', '下午茶时间到！努力之后，也要有一点甜。'],
      applause: ['听见掌声了吗？今天的你，也完成了很棒的一幕。', '不必一步到位。下一幕，我们一起慢慢来。'],
    },
    credits: ['角色／原模型：HoYoverse；模型编辑：给你柠檬椰果养乐多你会跟我玩吗。', '舞步参考《罪人的终幕》，为实验编排，并非原版动作或官方产品；无音乐。仅保存本机宠物偏好，不读取申请数据。'],
    loadScene: () => import('./focalorsScene').then(module => module.createFocalorsScene),
  },
  {
    id: 'qkiana', name: '琪亚娜（薪炎Q版）', tapAction: 'hi', localOnly: true,
    actions: [{ id: 'hi', label: 'HI', symbol: '✋' }, { id: 'happy', label: '开心', symbol: '☺' }, { id: 'ecstatic', label: '超开心', symbol: '✦' }, { id: 'dance', label: '跳舞', symbol: '♪' }, { id: 'sit', label: '坐下', symbol: '☾' }],
    randomActions: ['hi', 'happy', 'ecstatic', 'dance'],
    lines: {
      idle: ['琪亚娜到位！今天也一起把小小的美好守护好吧。', '火光不会催你赶路。累了的话，我就陪你歇一会儿。'],
      hi: ['HI，舰长！你的元气补给已经送达！', '看到你啦！来，一起挥挥手！'],
      happy: ['好耶！这份小小的开心，分你一半！', '蹦一下，烦恼先放到一边！'],
      ecstatic: ['超级——开心！今天的快乐要亮得像小太阳！', '元气满格！再蹦高一点点！'],
      dance: ['现在是琪亚娜的蹦蹦舞时间！跟上节拍！'],
      sit: ['先坐一会儿，晃晃脑袋。下一段路，我们再一起出发。'],
    },
    credits: ['角色与部分素材：miHoYo；Q版脸模：INTERNET Co., Ltd.／拉米（Poka Poka P）；改模：神帝宇。', '素材规则禁止二次配布与商用：琪亚娜仅使用你本机的 Pets/QKiana 原件，不随代码或dist上传。', '动作参考崩坏3Q版互动与薪炎之律者氛围，独立原创编排，非官方原版动作；无音乐。'],
    loadScene: () => import('./kianaScene').then(module => module.createKianaScene),
  },
]
export const petById = (id: unknown) => PETS.find(pet => pet.id === id) ?? PETS[0]
