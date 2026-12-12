import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';
import BorderGlow from './components/BorderGlow';
import MotionTitle from './components/MotionTitle';
import HonorGallery from './components/HonorGallery';
import { BasicServices, BookingProcess, PrivateCoaching } from './components/CoachingDetails';
import usePortfolioMotion from './usePortfolioMotion';
import Entrance from './entrance/Entrance';
import Archive from './components/Archive';
import './motion.css';
import './portfolio-edition.css';

const A = '/assets/';
const wechat = '18678161572';
const cardGlow = { edgeSensitivity: 30, glowColor: '28 88 72', backgroundColor: '#151713', borderRadius: 8, glowRadius: 30, glowIntensity: .9, coneSpread: 24, animated: false, colors: ['#f37843', '#d6b575', '#eae7dc'], fillOpacity: .22 };
const honors = [
  {
    title: '极限之地 · 线下赛道',
    sub: 'eXTREMESLAND / OFFLINE CIRCUIT',
    image: 'extremesland-never-quit-1280.webp',
    preview: 'extremesland-never-quit',
    alt: '极限之地线下赛道，对阵 Never Quit 的比分截图',
    label: '全国八强 · 南区亚军',
    year: '2026',
    photos: [
      { file: 'extremesland-never-quit-1280.webp', opponent: '对阵 Never Quit', caption: '远古遗迹 · 对阵 Never Quit · 13∶4' },
      { file: 'extremesland-xt-esports-1280.webp', opponent: '对阵 XT esports', caption: '远古遗迹 · 对阵 XT esports · 13∶11' },
    ],
  },
  {
    title: '完美 PNL · 东莞站',
    sub: 'PERFECT WORLD / DONGGUAN',
    image: 'pnl-dongguan-1440.webp',
    preview: 'pnl-dongguan',
    alt: '完美 PNL 东莞站亚军赛后合影',
    label: '东莞站亚军',
    text: '完美 PNL 东莞站亚军 · 赛后合影',
  },
  { title: '极限之地 · 深圳站', sub: 'eXTREMESLAND / SHENZHEN', image: 'champion-shenzhen.jpg', label: '线下冠军', year: '2026', text: '在线下赛场检验理解，用团队协作赢下每一个关键回合。' },
  { title: '极限之地 · 淄博站', sub: 'eXTREMESLAND / ZIBO', image: 'champion-zibo.jpg', label: '线下冠军', year: '2025', text: '2025 CS 亚洲公开赛淄博赛区冠军。' },
  { title: '极限之地 · 菏泽站', sub: 'eXTREMESLAND / HEZE', image: 'champion-heze.jpg', label: '线下冠军', year: '2026', text: '2026 极限之地城市对抗赛菏泽赛区冠军。' },
  { title: '完美 PNL · 拉萨站', sub: 'PERFECT WORLD / LHASA', image: 'champion-lhasa.jpg', label: '线下冠军', year: '2025', text: '完美世界 CS 全国联赛拉萨站冠军。' },
];
const imageSizes = '(max-width: 760px) calc(100vw - 40px), (max-width: 1100px) calc((100vw - 90px) / 2), (max-width: 1812px) calc((100vw - 138px) / 2), 837px';
function CardImage({ image, alt, preview }) {
  const stem = preview || image.replace('.jpg', '');
  const portrait = stem === 'champion-zibo' || stem === 'champion-lhasa';
  return <img loading="lazy" decoding="async" width={portrait ? 1080 : (image === 'match.jpg' || stem === 'extremesland-never-quit') ? 1280 : 1440} height={portrait ? 1441 : (image === 'match.jpg' || stem === 'extremesland-never-quit') ? 800 : 1080} src={A+stem+'-960.webp'} srcSet={A+stem+'-480.webp 480w, '+A+stem+'-960.webp 960w'} sizes={imageSizes} alt={alt}/>;
}
const Arrow = ({ diagonal = false }) => <span aria-hidden="true">{diagonal ? '↗' : '↗'}</span>;
function App() {
  const [filter, setFilter] = useState('全部');
  const [modal, setModal] = useState(null);
  const [copied, setCopied] = useState(false);
  const [active, setActive] = useState('home');
  const [menuOpen, setMenuOpen] = useState(false);
  const dialog = useRef(null);
  const page = useRef(null);
  usePortfolioMotion(page, filter);
  useEffect(() => {
    const observer = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id); }), { rootMargin: '-15% 0px -50% 0px' });
    document.querySelectorAll('main > section[id]').forEach(s => observer.observe(s));
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (modal) { dialog.current.showModal(); document.body.style.overflow = 'hidden'; }
    else { dialog.current?.close(); document.body.style.overflow = ''; }
    return () => { document.body.style.overflow = ''; };
  }, [modal]);
  const copyContact = async () => {
    try { await navigator.clipboard.writeText(wechat); setCopied(true); setTimeout(() => setCopied(false), 2500); }
    catch { setModal({ type: 'contact' }); }
  };
  useEffect(() => {
    const jump = () => {
      const target = document.getElementById(location.hash.slice(1));
      if (target) target.scrollIntoView({ behavior: 'instant' });
    };
    const id = requestAnimationFrame(jump);
    return () => cancelAnimationFrame(id);
  }, []);
  const navs = [['home','首页'], ['videos','抖音视频'], ['about','关于我'], ['work','精选成果'], ['strength','我的优势'], ['coaching','教学课程']];
  return <div className="portfolio" ref={page}>
    <a className="skip" href="#videos">跳至主要内容</a>
    <header className="header"><div className="nav wrap">
      <a className="brand" href="#home" aria-label="黑崎 首页"><img src="/favicon.svg" alt="" width="41" height="37"/><span>KUROSAKI</span></a>
      <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-label="切换导航">{menuOpen ? '关闭' : '菜单'}</button>
      <nav aria-label="主导航" className={menuOpen ? 'open' : ''}>{navs.map(([id, text]) => <a key={id} href={'#'+id} aria-current={active === id ? 'location' : undefined} className={active === id ? 'active' : ''} onClick={() => setMenuOpen(false)}>{text}</a>)}</nav>
      <a className="nav-contact" href="#contact">聊聊合作 <Arrow/></a>
    </div></header>
    <main>
      <section className="hero" id="home">
        <Entrance/>
        <div className="hero-shade"/>
        <div className="hero-main wrap">
          <div className="hero-copy">
            <p className="eyebrow"><i aria-hidden="true"/>深圳 Upset Gaming <span aria-hidden="true">/</span> 教练 · 指挥位</p>
            <h1><span className="byline"><img src="/assets/name.svg" width="494" height="218" alt="黑崎"/><img className="signature" src="/assets/autograph.svg" alt="" width="312" height="114"/></span>
              <span className="role"><em>CS2</em> 私人教练</span>
            </h1>
            <p className="hero-intro">带上你的 Demo，一起看清决定胜负的那一回合。</p>
            <div className="hero-actions">
              <a className="button primary" href="#videos"><svg aria-hidden="true" width="16" height="18" viewBox="0 0 16 18"><path d="M2 1L15 9L2 17Z" fill="currentColor"/></svg>抖音视频库</a>
              <a className="button courses" href="#coaching">课程与价格 <Arrow/></a>
            </div>
          </div>
        </div>
        <div className="hero-bottom wrap"><a href="#videos" className="scroll-cue"><svg aria-hidden="true" width="16" height="24" viewBox="0 0 16 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M8 1V22M1 15L8 22L15 15"/></svg>向下探索</a></div>
      </section>
      <aside className="result-ribbon" aria-label="近期赛事成绩"><div className="wrap">
        <strong>最新战绩</strong>
        <button onClick={() => setModal({ type: 'image', ...honors[0] })}>极限之地线下赛道 <b>全国八强 · 南区亚军</b></button>
        <button onClick={() => setModal({ type: 'image', ...honors[1] })}>完美 PNL 东莞站 <b>亚军</b></button>
      </div></aside>
      <Archive/>
      <section id="about" className="about section wrap">
        <div className="section-kicker"><span>02 / ABOUT ME</span><span>不止一种身份，同一种认真。</span></div>
        <div className="about-grid"><BorderGlow {...cardGlow} className="profile-glow" backgroundColor="#1a1c18"><div className="identity-card"><div className="identity-card-top"><span>PLAYER PROFILE</span><span className="orange">[ ACTIVE ]</span></div><div className="monogram" aria-label="黑崎个人标识">黑<span>崎</span><i>↗</i></div><div className="profile-name">KUROSAKI<small>黑崎 / COUNTER-STRIKE</small></div><div className="profile-bottom"><span>深圳 · CHINA</span><span>COACH / IGL</span></div></div></BorderGlow>
          <div className="about-copy"><MotionTitle first="在赛场上证明。" second={<span className="muted">在赛场外，传递。</span>}/><p>我是黑崎，一名资深 CSGO 指挥位玩家，现任深圳 <strong>Upset Gaming 半职业队教练</strong>。也以游戏博主与游戏运营的身份，持续探索竞技、教学与内容之间的连接。</p><p>师承天禄阿钟、MOS 九霞、CHG 于小侠等 CS 专业教练及指挥，系统学习职业级战术体系与教学方法。把真实对局里的经验，拆解成能理解、能练习、能复盘的进步路径。</p><div className="about-quote"><span>“</span>不只告诉你应该怎么打，更讲清楚为什么这么打。</div><div className="about-contact"><span>WECHAT / {wechat}</span><button onClick={copyContact}>{copied ? '已复制 ✓' : '复制微信 ↗'}</button></div></div></div>
        <div className="stats">{[['500','+','深度复盘教学成员'],['15','+','指导魔王 S 成员'],['20','+','指导钻石 S 成员'],['4','站','线下赛事冠军']].map(([n,u,t]) => <div className="stat" key={t}><strong>{n}<span>{u}</span></strong><p>{t}</p></div>)}</div>
        <p className="data-note">教学数据来自个人简历 · 赛事荣誉来自实拍记录</p>
      </section>
      <section id="work" className="work section"><div className="wrap"><div className="section-kicker"><span>03 / SELECTED WORK</span><span>RESULTS SPEAK LOUDER.</span></div><div className="section-heading"><MotionTitle first="每一份成绩，" second={<span className="muted">都有来路。</span>}/><div className="filters" role="group" aria-label="成果分类">{['全部','赛事荣誉','比赛记录','教学成果'].map(f => <button key={f} className={filter === f ? 'selected' : ''} onClick={() => setFilter(f)} aria-pressed={filter === f}>{f}{f === '全部' && <sup>{String(honors.length + 2).padStart(2, '0')}</sup>}</button>)}</div></div>
        <div className="projects">
          {['全部', '赛事荣誉'].includes(filter) && honors.map((p, i) => (
            <BorderGlow {...cardGlow} className="project-glow" key={p.title}>
              <button className={'project-card honor-card honor-' + i} onClick={() => setModal({ type: 'image', ...p })}>
                <div className="project-image">
                  <span className="image-curtain" aria-hidden="true" />
                  <CardImage image={p.image} preview={p.preview} alt={p.alt || p.title + '冠军奖杯与证书'} />
                  <span className="project-tag">{p.label}</span>
                  <span className="open-icon"><Arrow /></span>
                  <div className="project-index">{String(i + 1).padStart(2, '0')}</div>
                </div>
                <div className="project-info">
                  <div><span>{p.sub}</span><h3>{p.title}</h3></div>
                  {p.year && <span className="project-year">{p.year}</span>}
                </div>
              </button>
            </BorderGlow>
          ))}
          {['全部', '比赛记录'].includes(filter) && <BorderGlow {...cardGlow} className="project-glow"><button className="project-card teaching-card" onClick={() => setModal({ type:'image', title:'比赛记录 · 火车地图战胜魔法披风战队', image:'match.jpg', text:'这张截图记录的是在火车（Train / 列车停放站）地图上战胜魔法披风（Magic cape）战队的那一局比赛。'  })}><div className="project-image"><span className="image-curtain" aria-hidden="true"/><CardImage image="match.jpg" alt="火车地图战胜魔法披风战队的比赛截图"/><span className="project-tag">比赛记录</span><span className="open-icon"><Arrow/></span><div className="teaching-overlay"><span className="mini-label">TRAIN / MAGIC CAPE</span><h3>战胜魔法披风</h3><p>火车 Train · 一局值得记录的团队交锋</p></div></div><div className="project-info"><div><span>COMPETITIVE PLAY / MATCH ARCHIVE</span><h3>火车地图 · 战胜魔法披风</h3></div><span className="project-year">MATCH</span></div></button></BorderGlow>}
          {['全部', '教学成果'].includes(filter) && <BorderGlow {...cardGlow} className="project-glow"><button className="project-card feedback-card" onClick={() => setModal({ type:'feedback' })}><div className="project-image feedback-preview"><span className="image-curtain" aria-hidden="true"/><div className="feedback-text"><span className="mini-label">REAL FEEDBACK. REAL PROGRESS.</span><span className="quote-mark">“</span><h3>把「知道」，<br/>变成「做到」。</h3><p>从个人 Demo 分析，到意识与回合决策。<br/>进步，藏在每一次认真的复盘里。</p><span className="feedback-link">阅读学员原始评价 <Arrow/></span></div><div className="feedback-paper"><img loading="lazy" decoding="async" width="240" height="2677" src={A+'feedback-preview.webp'} alt="学员聊天反馈长图预览"/></div><span className="open-icon"><Arrow/></span></div><div className="project-info"><div><span>1-ON-1 MENTORING / STUDENT STORIES</span><h3>学员的进步，就是最好的回答</h3></div><span className="project-year">FEEDBACK</span></div></button></BorderGlow>}
        </div>
      </div></section>
      <section id="strength" className="section strengths wrap"><div className="section-kicker"><span>04 / MY APPROACH</span><span>把复杂的对局，拆成清晰的下一步。</span></div><div className="section-heading"><MotionTitle first="实力之外，" second={<span className="muted">还有方法。</span>}/><p className="heading-description">从个人操作到团队协同，<br/>让训练有方向，让成长可持续。</p></div><div className="capabilities">{[
        ['01','⌖','职业级战术理解','TACTICAL THINKING','以指挥位视角串联信息、节奏与决策。把职业级战术体系，转化为适合你当前段位的实战方案。','战术体系 / 回合决策 / 中期节奏'],
        ['02','◎','针对性的深度复盘','DEMO ANALYSIS','从真实 Demo 找出问题根源，区分操作、意识与协同短板。讲清每一步背后的判断，而不只给答案。','问题定位 / 决策分析 / 专项调整'],
        ['03','↗','可执行的成长路径','PERSONAL COACHING','基于你的薄弱点制定训练计划，以热身、练枪、录屏、作业和答疑形成持续反馈。','1 对 1 / 定制训练 / 持续跟进'],
        ['04','⏣','跨越赛场的表达','CONTENT & OPERATIONS','结合游戏博主、游戏运营与教练的多重视角，关注玩家真正的困惑，把复杂经验讲得清楚。','游戏内容 / 玩家沟通 / 经验转化'],
      ].map(([n,icon,t,en,p,tags]) => <article className="capability" key={n}><div className="capability-top"><span>{n} /</span><span className="cap-icon">{icon}</span></div><h3>{t}</h3><span className="mini-label">{en}</span><p>{p}</p><div className="cap-tags">{tags}</div></article>)}</div><div className="process"><span className="process-title">进步，从一次复盘开始</span>{['分析 Demo','定制方案','实战练习','复盘调整'].map((p,i) => <React.Fragment key={p}><span className="process-arrow">↗</span><span><small>0{i+1}</small>{p}</span></React.Fragment>)}</div></section>
      <section id="coaching" className="coaching section"><div className="wrap">
        <div className="section-kicker"><span>05 / PRIVATE COACHING</span><span>找到适合你的下一步。</span></div>
        <div className="section-heading"><MotionTitle first="课程与价格" second={<span className="muted">选你的练法</span>}/><nav className="course-links" aria-label="课程分类"><a href="#basic-courses">复盘与课时套餐 ↓</a><a href="#private-plans">段位私教与权益 ↓</a></nav></div>
        <BasicServices onConsult={course => setModal({ type: 'contact', course })}/>
        <PrivateCoaching onConsult={course => setModal({ type: 'contact', course })}/>
        <BookingProcess onConsult={course => setModal({ type: 'contact', course })}/>
      </div></section>
      <section id="contact" className="contact"><div className="wrap contact-inner"><div className="section-kicker"><span>06 / NEXT ROUND</span><span><i className="status-dot"/> OPEN FOR CONVERSATION</span></div><div className="contact-content"><p className="mini-label">COACHING / CONTENT / COLLABORATION</p><MotionTitle first="下一局，" second={<>一起<span className="orange">变强</span><span className="contact-arrow">↗</span></>}/><p>不分段位，只分态度。<br/>私教咨询、游戏内容、项目合作，欢迎来聊。</p><button className="button primary contact-button" onClick={() => setModal({ type:'contact' })}>添加微信，开始交流 <Arrow/></button><button className="contact-number" onClick={copyContact}>WECHAT <span>{wechat}</span> <span>{copied ? '已复制 ✓' : '复制 ↗'}</span></button></div><footer><a href="#home" className="footer-brand">KUROSAKI<span>黑崎</span></a><span>© {new Date().getFullYear()} KUROSAKI · 热爱不止，进步不停。</span><a href="#home">BACK TO TOP ↑</a></footer></div></section>
    </main>
    <div role="status" className={'toast '+(copied ? 'show' : '')}>微信号已复制：{wechat}</div>
    <dialog ref={dialog} onCancel={() => setModal(null)} onClick={e => { if(e.target === dialog.current) setModal(null); }} aria-label={modal?.title || (modal?.type === 'contact' ? '联系黑崎' : '学员原始评价')}><div className="modal-top"><span>{modal?.type === 'contact' ? 'LET’S TALK / 联系黑崎' : modal?.type === 'feedback' ? 'STUDENT FEEDBACK / 学员原始评价' : modal?.title}</span><button className="close" onClick={() => setModal(null)} aria-label="关闭弹窗">✕</button></div>{modal?.type === 'contact' ? <div className="contact-modal"><span className="mini-label">你的下一次进步，从这里开始。</span><h2>{modal.course ? modal.course : '你好，我是黑崎。'}</h2>{modal.course && <p className="selected-course">课程咨询 · 添加微信时请备注课程名称</p>}<p>在微信搜索下方号码，添加时可以备注你的当前段位与想改善的问题；内容及项目合作也欢迎联系。</p><div className="wechat-value">{wechat}</div><button className="button primary" onClick={copyContact}>{copied ? '已复制微信号 ✓' : '复制微信号'} <Arrow/></button></div> : modal?.photos ? <HonorGallery photos={modal.photos} result={modal.label}/> : modal && <div className="image-modal">{modal.text && <p>{modal.text}</p>}<img decoding="async" src={A+(modal.type === 'feedback' ? 'feedback.jpg' : modal.image)} alt={modal.type === 'feedback' ? '用户提供的完整学员反馈截图' : (modal.alt || modal.title)}/></div>}</dialog>
  </div>;
}
createRoot(document.getElementById('root')).render(<App/>);
