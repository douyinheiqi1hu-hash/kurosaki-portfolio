export const lessonPrice = 150;
export const trialPrice = 10;

export const services = [
  {
    name: '常规复盘 + 跑图 + 总结指导',
    price: 150,
    unit: '/ 把',
    duration: '平均每把约 1.5 小时',
    description: '拿你自己的一场 Demo 来，从丢掉的回合找问题。一起进图走一遍站位和道具，拆开讲思路、枪法、怎么改，最后列出下一场要练的事',
    review: '我见过陪玩店的普通魔王教学收 140 元一小时，也见过 100 元一把、平均半小时的复盘。我给 S 以下玩家看一把，通常一小时起步，按整把收费。比如一回合交了道具还是进不了点，我会带你进图走一遍，看问题出在落点、时机还是补枪位置',
  },
  {
    name: '1 对 1 亲自教学',
    price: lessonPrice,
    unit: '/ 节',
    description: '一节一小时。带上你最想解决的问题，现场练枪、跑图或拆解回合，我边看边纠正',
  },
  {
    name: '四节课套餐',
    price: 538,
    unit: '/ 四节',
    description: '四节集中练思路与技巧。我保证教到你在这两项上能压过同段位对手：看懂局势，知道何时抢位置、何时等队友补枪',
    bonus: '赠一次 Demo 复盘',
  },
  {
    name: '八节课套餐',
    price: 988,
    unit: '/ 八节',
    description: '从基本功练到连续回合决策，保证你具备在同段位游龙的实力。S 以下的学员，练到有实力冲 S',
  },
  {
    name: '练枪专属定制 + 后续指导',
    price: 188,
    unit: '/ 套',
    description: '按当前水平定制练枪和热身计划，每天查看练习录像，根据表现调整下一阶段任务',
  },
];

const sharedExtras = [
  '练枪录播课', '沙二录播课', '迷城录播课', '遗迹录播课',
  '剪辑指导', '直播指导', '账号运营指导', 'AI 基础指导',
];

export const privatePlans = [
  {
    name: 'S 以下顿悟进阶 S 教练套餐',
    rank: 'S 以下 → S',
    price: 1388,
    audience: '卡在 S 以下，希望学会自己判断回合的玩家',
    lessons: '每周 2 节一对一 + 1 节 Demo 复盘',
    schedule: '每节 1 小时',
    training: '内部录像课与一对一练枪指导。围绕你的实战问题制定提升方案，练意识、回合决策和打法调整，长期答疑',
    goal: '先建立上 S 所需的技巧与思路。上 S 后继续用这套方法复盘，坚持自我监督、勤练枪法，进一步冲击钻 S',
    extras: [...sharedExtras, '找队友', '比赛指导'],
    surprise: '神秘教学课',
    extrasValue: 4888,
  },
  {
    name: '钻 S 私人教练',
    rank: 'S → 钻 S',
    price: 1888,
    audience: '已经有基础，想建立稳定打法、冲击钻 S 的玩家',
    lessons: '每周 2 节一对一 + 2 节 Demo 复盘',
    schedule: '每节 1 小时',
    training: '内部录像课与一对一练枪指导。分阶段打磨思路、枪法、道具和配合，按实战表现调整专项训练，长期答疑。基础成型后可结合车队尝试线下赛',
    goal: '建立自己的打法体系，明确不同局势下该拿什么信息、选哪个位置、怎样与队友配合',
    extras: sharedExtras,
    surprise: '神秘权益',
  },
  {
    name: '魔王 S 私人教练',
    rank: '冲击魔王 S',
    price: 2888,
    audience: '想冲击魔王 S，需要长期专项训练的高段位玩家',
    lessons: '每周可无限约课与复盘',
    schedule: '具体时间提前预约',
    training: '结合前两档的教学内容，制定个人专项训练。围绕薄弱环节反复检验，深入拆解高强度对局里的战术、信息与决策，长期答疑',
    goal: '冲击魔王 S，建立职业级游戏理解',
    extras: sharedExtras,
    surprise: '神秘权益',
  },
];
