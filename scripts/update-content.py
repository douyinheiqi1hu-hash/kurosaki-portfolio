from pathlib import Path
p=Path('src/main.jsx')
s=p.read_text(encoding='utf-8')
if 'id="coaching"' in s:
    raise SystemExit('Coaching is already integrated. Current prices live in src/coachingCatalog.js.')
s=s.replace("['strength','我的优势']", "['strength','我的优势'], ['coaching','教学课程']")
s=s.replace('poster="/assets/tactical-poster.svg"><source src="/assets/tactical.webm" type="video/webm"', 'poster="/assets/gameplay-poster.jpg"><source src="/assets/gameplay.mp4" type="video/mp4"')
s=s.replace("{filter !== '赛事荣誉' && <><button className=\"project-card teaching-card\"", "{filter !== '教学成果' && <button className=\"project-card teaching-card\"")
s=s.replace("title:'团队执教 · 以战术突破上限', image:'match.jpg', text:'简历记录：带领 3 支金 S 队击败魔王 PL 队。配图为提供的比赛战绩记录。'", "title:'比赛记录 · 战胜魔法披风战队', image:'match.jpg', text:'这张截图记录的是战胜魔法披风（Magic cape）战队的那一局比赛。' ")
s=s.replace('alt="完美世界全国联赛比赛战绩记录"/><span className="project-tag">团队执教', 'alt="战胜魔法披风战队的比赛截图"/><span className="project-tag">比赛记录')
s=s.replace('<strong>3<span>支</span></strong><p>金 S 队，击败魔王 PL 队</p>', '<span className="mini-label">MATCH ARCHIVE / MAGIC CAPE</span><h3>战胜魔法披风</h3><p>一局值得记录的团队交锋</p>')
s=s.replace('TEAM COACHING / TACTICAL THINKING</span><h3>让团队理解，成为制胜关键</h3></div><span className="project-year">COACH</span></div></button>', 'COMPETITIVE PLAY / MATCH ARCHIVE</span><h3>对阵魔法披风 · 比赛记录</h3></div><span className="project-year">MATCH</span></div></button>}')
s=s.replace('<button className="project-card feedback-card"', "{filter !== '赛事荣誉' && <button className=\"project-card feedback-card\"")
s=s.replace('</div></button></>}', '</div></button>}')
courses='''      <section id="coaching" className="coaching section"><div className="wrap">
        <div className="section-kicker"><span>04 / PRIVATE COACHING</span><span>找到适合你的下一步。</span></div>
        <div className="section-heading"><h2>你的目标，<br/><span className="muted">专属的进阶方案。</span></h2><p className="heading-description">从突破 S 段，到建立完整的打法体系。<br/>一对一讲解、Demo 复盘与持续训练相结合。</p></div>
        <div className="pricing-grid">{[
          { name:'S 冲刺课', en:'BUILD YOUR FOUNDATION', price:'888', audience:'想快速突破 S 段的玩家', lessons:'每周 2 节 1 对 1 + 1 节 Demo 复盘', note:'每节 1 小时', items:['内部录像课 + 练枪全程 1 对 1 指导','根据当前段位制定提升方案','重点培养思路、意识与回合决策','根据实战情况持续调整打法','长期问题答疑'], goal:'逐渐具备自己分析、自己解决问题的能力。' },
          { name:'冲击钻 S 私人教练', en:'BUILD YOUR OWN SYSTEM', price:'1588', audience:'想系统提升、冲击钻石 S 的玩家', lessons:'每周 2 节 1 对 1 + 2 节 Demo 复盘', note:'每节 1 小时', items:['内部录像课 + 练枪全程 1 对 1 指导','制定长期提升路线与专项训练','思路 / 意识 / 枪法 / 道具 / 战术 / 回合处理','按阶段表现不断调整训练方向','长期答疑；基础成型后可结合车队尝试线下赛'], goal:'逐渐建立属于自己的完整打法体系。' },
          { name:'冲击魔王私人教练', en:'PUSH YOUR UNDERSTANDING', price:'2388', audience:'想冲击魔王 S 的高端玩家', lessons:'每周可无限约课与复盘', note:'具体时间提前预约', items:['包含 S 冲刺课与钻 S 教练全部权益','专属定制训练计划','针对个人短板持续进行专项调整','结合实战不断深化战术与决策理解','长期问题答疑'], goal:'冲击魔王 S，建立职业级游戏理解。' },
        ].map((course,i)=><article className={'price-card '+(i===1?'featured':'')} key={course.name}><div className="price-top"><span>0{i+1} /</span><span>{course.en}</span></div><h3>{course.name}</h3><p className="course-audience">{course.audience}</p><div className="price"><span>¥</span>{course.price}</div><div className="course-lessons"><strong>{course.lessons}</strong><small>{course.note}</small></div><ul>{course.items.map(item=><li key={item}>{item}</li>)}</ul><div className="course-goal"><span>教学目标</span><p>{course.goal}</p></div><button className={'button '+(i===1?'primary':'course-button')} onClick={()=>setModal({type:'contact',course:course.name})}>咨询这门课程 <Arrow/></button></article>)}</div>
        <p className="pricing-note">课程价格与权益依照个人介绍展示；课程周期、预约安排及具体细则，请添加微信确认。</p>
        <div className="coaching-flow"><span>每一步，都有反馈</span><p>提前一天约课 <i>→</i> 个人备课 <i>→</i> 讲解与录屏 <i>→</i> 任务与作业 <i>→</i> 调整方案 <i>→</i> 课后答疑</p></div>
      </div></section>
'''
s=s.replace('      <section id="contact"',courses+'      <section id="contact"')
s=s.replace('04 / NEXT ROUND','05 / NEXT ROUND')
s=s.replace('<h2>你好，我是黑崎。</h2><p>', '<h2>{modal.course ? modal.course : \'你好，我是黑崎。\'}</h2>{modal.course && <p className="selected-course">课程咨询 · 添加微信时请备注课程名称</p>}<p>')
p.write_text(s,encoding='utf-8')
