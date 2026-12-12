// Public video IDs are strings (beyond Number.MAX_SAFE_INTEGER). Keep newest first.
// The site organizes episodes by title and cover. It does not need a Douyin login or API.
export const profile = 'https://www.douyin.com/user/MS4wLjABAAAAkCKkemx4ZA6v8p9OP8xdOWON9lDcKq4jwNdxyvmqc48';
const groups = {
  dust: '沙二 C+ 闭眼上 S',
  clinic: '思路把脉社',
  mirage: '魔王 S 小技巧 · 迷城篇',
  tips: '魔王 S 小技巧 · 沙二篇',
};
const tags = { ...groups, lab:'实测', move:'魔王 S 小技巧', match:'赛事与集锦', defense:'防守解构' };
const keywords = {
  dust:'dust2 沙漠二', tips:'dust2 沙漠二', mirage:'mirage 荒漠迷城', move:'身法 移动',
  clinic:'demo 复盘', defense:'ancient', lab:'fps 优化', match:'比赛 高光',
};

// [Douyin id, cover & optional clip stem, group, short title, episode, preview available]
export const videos = [
  ['7717635346527177994', 'dust4', 'dust', '引蛇出洞守 A 包', 4, true],
  ['7716836159082466611', 'fps', 'lab', '用豆包给 CS2 提帧', null, true],
  ['7714331252328860938', 'dust3', 'dust', '请君入瓮刷 A 小（下）', 3, true],
  ['7713608271076035881', 'dust2', 'dust', '请君入瓮刷 A 小（上）', 2, true],
  ['7712498285604343080', 'dust1', 'dust', '关门打狗抢 A 大', 1, true],
  ['7702510681249140022', 'demo1', 'clinic', '遗迹复盘 · 怎么判断 Rush B 和抢中', 2, true],
  ['7699200212509740329', 'silent', 'move', '静步时机和进阶技巧', null, true],
  ['7698295548507376931', 'stop', 'move', '急停技巧', null, true],
  ['7696148915132894515', '9', 'mirage', 'A1 进攻思路（下）', 6],
  ['7694694407190236467', '10', 'match', '赌上全部，只为追寻那 1% 的可能'],
  ['7693045940458843321', '11', 'mirage', 'A1 进攻思路（上）', 5],
  ['7689052402057481523', '12', 'defense', '远古遗迹 CT 抢中'],
  ['7688762590536813864', '13', 'mirage', 'A2 楼进攻讲解', 4],
  ['7687540460499275023', '14', 'mirage', '整治干拉哥五连招', 3],
  ['7685654358091975987', '15', 'match', '黑判官质检 CS 魔王护 · 半场倒一？'],
  ['7684912450004634926', '16', 'mirage', '整治干拉哥 · 第二期', 2],
  ['7683430937748573455', '17', 'mirage', '整治干拉哥 · 第一期', 1],
  ['7682414978480999714', '18', 'tips', '沙二篇 · 第五期', 5],
  ['7681572261978967342', '19', 'tips', '中门对狙', 4],
  ['7680884674494860590', '20', 'clinic', 'Demo 问诊开方 · 粉丝复盘', 1],
  ['7679412132403760394', '21', 'tips', '沙二篇 · 第三期', 3],
  ['7678264838308498729', '22', 'tips', '沙二篇 · 第二期', 2],
  ['7677598867579227443', '23', 'tips', '沙二篇 · 第一期', 1],
  ['7659695654953106021', '24', 'match', 'ups 跑打最佳使用者'],
].map(([id, asset, key, title, episode, hasClip]) => ({
  id, title, episode, key, tag:tags[key], cover:'/archive/'+asset+'.webp',
  clip: hasClip ? '/archive/'+asset+'.mp4' : null,
  url:'https://www.douyin.com/video/'+id,
  search: [tags[key], title, keywords[key], episode ? '第'+episode+'期' : ''].join(' ').normalize('NFKC').toLowerCase().replace(/\s/g,''),
}));
export const series = Object.entries(groups).map(([key, title]) => ({
  key, title, list: videos.filter(v => v.key === key).sort((a,b) => a.episode-b.episode),
}));
