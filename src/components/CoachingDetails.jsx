import React from 'react';
import './CoachingDetails.css';

const services = [
  { name: '常规直接复盘', price: '100', unit: '/ 小时', tag: 'LIVE REVIEW', description: '按小时计费，不按 Demo 数量计费，围绕实际对局问题进行复盘。' },
  { name: '深度 Demo 复盘', price: '150', unit: '/ 小时', tag: 'DEEP ANALYSIS', description: '包含提前准备 + 一小时复盘。先单独观看 Demo 并备课，再按预约时间精讲。' },
  { name: '1 对 1 亲自教学', price: '100', unit: '/ 小时', tag: 'PERSONAL SESSION', description: '按小时计费，定制思路、道具、枪法、战术等教学内容。' },
  { name: '四节课套餐', price: '368', tag: 'FOUR SESSIONS', description: '四节课程，赠送一次 Demo 复盘。', bonus: '含赠送复盘' },
  { name: '练枪专属定制 + 后续指导', price: '188', tag: 'AIM TRAINING', description: '定制练枪与热身计划，不同阶段采用不同方式，每天观看练枪录像并指导。' },
];

const steps = [
  ['提前一天约课', '添加微信，沟通课程与时间，提前一天预约。'],
  ['个人备课', '围绕你的问题和训练目标，准备讲解内容。'],
  ['讲解与录屏', '一对一拆解关键问题，结合录屏回看细节。'],
  ['任务与作业', '将课上内容转化为具体的练习任务。'],
  ['调整方案', '根据练习与实战反馈，调整下一阶段方案。'],
  ['课后答疑', '带着练习中遇到的问题，继续交流与复盘。'],
];

export function BasicServices({ onConsult }) {
  return <div className="basic-services" aria-labelledby="basic-services-title">
    <div className="coaching-subheading">
      <div><span className="mini-label">01 / START WITH THE BASICS</span><h3 id="basic-services-title"><span className="detail-title-mask"><span className="detail-title-line">基础课与练枪计划</span></span></h3></div>
      <p>一次复盘，一节课，或一份专属练枪计划。<br/>从你眼下最想解决的问题开始。</p>
    </div>
    <div className="service-list">
      {services.map((service, index) => <article className="service-row" key={service.name}>
        <span className="service-number">0{index + 1}</span>
        <div className="service-copy"><span className="mini-label">{service.tag}</span><h4>{service.name}{service.bonus && <small>{service.bonus}</small>}</h4><p>{service.description}</p></div>
        <div className="service-price" aria-label={`${service.price} 元${service.unit || ''}`}><span className="service-price-reveal"><small>¥</small>{service.price}<em>{service.unit}</em></span></div>
        <button className="service-consult" onClick={() => onConsult(service.name)} aria-label={`咨询${service.name}`}><span>咨询</span><i aria-hidden="true">↗</i></button>
        <span className="service-rule" aria-hidden="true"/>
      </article>)}
    </div>
    <div className="trial-banner">
      <div className="trial-price"><small>¥</small>10<span>录像试听</span></div>
      <div className="trial-copy"><h4>先听一段，再决定下一步。</h4><p>¥10 可试听内部课录像；满意后补 ¥90（合计 ¥100），预约一小时正式课。</p></div>
      <button className="button course-button" onClick={() => onConsult('¥10 内部课录像试听')}>咨询试听 <span aria-hidden="true">↗</span></button>
    </div>
  </div>;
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
