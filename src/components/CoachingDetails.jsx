import React from 'react';
import { lessonPrice, privatePlans, services, trialPrice } from '../coachingCatalog';
import './CoachingDetails.css';
import './CourseMenu.css';

const steps = [
  ['提前一天约课', '添加微信，沟通课程与时间，提前一天预约。'],
  ['个人备课', '围绕你的问题和训练目标，准备讲解内容。'],
  ['讲解与录屏', '一对一拆解关键问题，结合录屏回看细节。'],
  ['任务与作业', '将课上内容转化为具体的练习任务。'],
  ['调整方案', '根据练习与实战反馈，调整下一阶段方案。'],
  ['课后答疑', '带着练习中遇到的问题，继续交流与复盘。'],
];

export function BasicServices({ onConsult }) {
  return <div id="basic-courses" className="basic-services" aria-labelledby="basic-services-title">
    <div className="coaching-subheading">
      <div><h3 id="basic-services-title"><span className="detail-title-mask"><span className="detail-title-line">复盘与一对一教学</span></span></h3></div>
      <p>带一场 Demo 复盘，或约时间跟我一起练</p>
    </div>
    <div className="service-list">
      {services.map((service, index) => <article className="service-row" key={service.name}>
        <span className="service-number">0{index + 1}</span>
        <div className="service-copy"><h4>{service.name}{service.bonus && <small>{service.bonus}</small>}</h4><p>{service.description}</p>
          {service.review && <details className="review-method">
            <summary>一把复盘会讲多久？</summary>
            <p>我见过陪玩店的普通魔王教学收 140 元一小时，也见过 100 元一把、平均半小时的复盘。我给 S 以下玩家看一把，通常要一小时起步，按整把收费。比如一回合交了道具还是进不了点，我会带你进图走一遍，看问题出在落点、时机还是补枪位置</p>
          </details>}
        </div>
        <div className="service-price" aria-label={`${service.price} 元${service.unit || ''}`}><span className="service-price-reveal"><small>¥</small>{service.price}<em>{service.unit}</em></span></div>
        <button className="service-consult" onClick={() => onConsult(service.name)} aria-label={`咨询${service.name}`}><span>咨询</span><i aria-hidden="true">↗</i></button>
        <span className="service-rule" aria-hidden="true"/>
      </article>)}
    </div>
    <div className="trial-banner">
      <div className="trial-price"><small>¥</small>{trialPrice}<span>录像试听</span></div>
      <div className="trial-copy"><h4>先听一段内部课</h4><p>试听 ¥{trialPrice}，满意后补 ¥{lessonPrice - trialPrice}（合计 ¥{lessonPrice}），预约一节一对一正式课</p></div>
      <button className="button course-button" onClick={() => onConsult('¥10 内部课录像试听')}>咨询试听 <span aria-hidden="true">↗</span></button>
    </div>
  </div>;
}

export function PrivateCoaching({ onConsult }) {
  return <section id="private-plans" aria-labelledby="private-plans-title">
    <div className="coaching-subheading advanced-heading">
      <div><h3 id="private-plans-title"><span className="detail-title-mask"><span className="detail-title-line">按目标段位选私教</span></span></h3></div>
      <p>比较授课频次、训练目标和随课权益</p>
    </div>
    <div className="pricing-grid private-plans-grid">
      {privatePlans.map(plan => <article className="price-card private-plan" key={plan.name}>
        <div className="plan-heading">
          <span className="rank-label">{plan.rank}</span>
          <h3>{plan.name}</h3>
          <p className="course-audience">{plan.audience}</p>
        </div>
        <div className="price"><span>¥</span>{plan.price}</div>
        <div className="course-lessons"><strong>{plan.lessons}</strong><small>{plan.schedule}</small></div>
        <div className="plan-training"><h4>怎么练</h4><p>{plan.training}</p><h4>训练目标</h4><p>{plan.goal}</p></div>
        <div className="plan-extras">
          <h4><b>{plan.extras.length}</b> 套随课赠送权益</h4>
          <p className="extras-highlight">另赠{plan.surprise}</p>
          {plan.extrasValue && <p className="extras-value">整套赠送权益价值 <strong>¥{plan.extrasValue}</strong></p>}
          <details><summary>查看 {plan.extras.length} 项权益清单</summary>
            <ol>{plan.extras.map(extra => <li key={extra}>{extra}</li>)}</ol>
          </details>
        </div>
        <button className="button course-button" onClick={() => onConsult(plan.name)} aria-label={`咨询${plan.name}`}>咨询这门课程 <span aria-hidden="true">↗</span></button>
      </article>)}
    </div>
    <p className="pricing-note">课程周期和近期可约时间，请在报名前与我确认</p>
  </section>;
}

export function BookingProcess({ onConsult }) {
  return <div className="booking-process" aria-labelledby="booking-title">
    <div className="coaching-subheading">
      <div><span className="mini-label">03 / HOW WE WORK</span><h3 id="booking-title"><span className="detail-title-mask"><span className="detail-title-line">每一步，都有反馈。</span></span></h3></div>
      <div className="booking-intro"><span>约课与教学流程</span><p>提前一天预约，从沟通到课后答疑。<br/>让每一节课，都接得上下一次练习。</p></div>
    </div>
    <ol className="booking-steps">
      {steps.map(([title, description], index) => <li className="booking-step" key={title}>
        <div className="step-track" aria-hidden="true"><span className="step-number">0{index + 1}</span><span className="step-line"/><span className="step-arrow">↗</span></div>
        <h4>{title}</h4><p>{description}</p>
      </li>)}
    </ol>
    <div className="booking-bottom"><p><span className="status-dot"/>准备好开始了吗？先聊聊你想突破的地方。</p><button className="button primary" onClick={() => onConsult('课程预约')}>添加微信，预约课程 <span aria-hidden="true">↗</span></button></div>
  </div>;
}
