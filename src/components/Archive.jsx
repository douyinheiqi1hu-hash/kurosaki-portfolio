import React, { useEffect, useRef, useState } from 'react';
import { profile, videos, series } from '../videoCatalog';
import { scheduleRefresh } from '../motionScheduler';
import './Archive.css';

const external = { target: '_blank', rel: 'noopener noreferrer' };
const num = n => String(n).padStart(2,'0');
const Out = () => <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M4 16 16 4M5 4h11v11"/></svg>;
const Play = () => <svg viewBox="0 0 12 14" width="10" height="12" fill="currentColor" aria-hidden="true"><path d="M1 1L11 7L1 13Z"/></svg>;

function Preview({ video, list, select, close }) {
  const dialog = useRef(null);
  const index = list.indexOf(video);
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    const node = dialog.current;
    const previous = document.body.style.overflow;
    node.showModal();
    document.body.style.overflow = 'hidden';
    return () => { node.close(); document.body.style.overflow = previous; };
  }, []);
  return <dialog ref={dialog} className="preview" aria-label="视频预览" onCancel={close}
    onClick={e => { if (e.target === dialog.current) close(); }}>
    <div>
      <div className="preview-head"><span>片头预览　/　15 秒</span><button onClick={close} aria-label="关闭预览">×</button></div>
      <video key={video.id} src={video.clip} controls autoPlay playsInline onError={() => setUnavailable(true)} aria-label={video.title}/>
      {unavailable && <p role="status">预览暂时无法播放，可直接前往抖音观看。</p>}
      <div className="preview-foot">
        <div><small>{video.tag}</small><h3>{video.title}</h3></div>
        <a className="button primary" href={video.url} {...external}>抖音看完整版 <Out/></a>
      </div>
      {list.length>1 && <div className="clip-nav">
        <button disabled={!index} onClick={() => { setUnavailable(false); select(list[index-1]); }}>← 上一条</button>
        <span>{num(index+1)} / {num(list.length)}</span>
        <button disabled={index === list.length-1} onClick={() => { setUnavailable(false); select(list[index+1]); }}>下一条 →</button>
      </div>}
    </div>
  </dialog>;
}

function ClipButton({ video, onSelect }) {
  return video.clip && <button className="clip-link" onClick={() => onSelect(video)} aria-label={'预览 15 秒，'+video.title}><Play/>预览 15 秒</button>;
}

function VideoCard({ video, onSelect }) {
  return <article className="archive-card">
    <a href={video.url} {...external} aria-label={'在抖音观看，'+video.tag+'，'+video.title}>
      <div className="archive-cover">
        <img loading="lazy" decoding="async" src={video.cover} width="720" height="540" alt=""/>
        <span><Out/></span>
      </div>
      <h3>{video.title}</h3>
    </a>
    <div className="archive-meta"><span>{video.tag}</span><ClipButton video={video} onSelect={onSelect}/></div>
  </article>;
}

function SeriesList({current, choose, onSelect}) {
  return <div className="collection">
    <div className="series-picker" role="group" aria-label="选择系列">
      {series.map(item => <button key={item.key} aria-pressed={current === item} onClick={() => choose(item)}>
        <img loading="lazy" decoding="async" width="92" height="69" src={item.list.at(-1).cover} alt=""/>
        <span>{item.title}<small>共 {item.list.length} 集</small></span>
      </button>)}
    </div>
    <div className="episodes" aria-live="polite">
      <h3>{current.title}</h3>
      {current.list.map((v,i) => <article key={v.id}>
        <a {...external} href={v.url}><span className="episode-n">{num(i+1)}</span>{v.title}</a>
        <ClipButton video={v} onSelect={onSelect}/>
        <a className="watch" {...external} href={v.url} aria-label={'在抖音观看，'+v.title}><span>抖音观看</span><Out/></a>
      </article>)}
    </div>
  </div>;
}

export default function Archive() {
  const [query,setQuery] = useState('');
  const [grouped,setGrouped] = useState(false);
  const [current,choose] = useState(series[0]);
  const [oldest,setOldest] = useState(false);
  const [limit,show] = useState(4);
  const [preview,select] = useState(null);
  const root = useRef(null);
  const terms = query.trim().normalize('NFKC').toLowerCase().split(/\s+/);
  const results = videos.filter(v => terms.every(t => v.search.includes(t)));
  if (oldest) results.reverse();
  const shown = results.slice(0,limit);
  useEffect(() => {
    const observer = new ResizeObserver(scheduleRefresh);
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);
  const collapse = () => {
    show(4);
    root.current.scrollIntoView({block:'start', behavior:'instant'});
    root.current.querySelector('.archive-tabs button').focus({ preventScroll: true });
  };
  return <section className="archive" id="videos" ref={root}>
    <div className="wrap">
      <div className="archive-title">
        <div><div className="archive-label">01 / VIDEO ARCHIVE</div><h2>抖音视频库</h2></div>
        <a href={profile} {...external} aria-label="打开 CS2黑崎 抖音主页，抖音号 977044658">
          <svg width="21" height="24" viewBox="0 0 22 24" aria-hidden="true"><path fill="currentColor" d="M13 1h4c0 3.5 1.8 5.4 5 6v4a10 10 0 0 1-5-1.6V16a7.5 7.5 0 1 1-8.8-7.4v4.2a3.4 3.4 0 1 0 4.8 3.3z"/></svg>
          <span>CS2黑崎<small>抖音号 977044658</small></span><Out/>
        </a>
      </div>
      <div className="archive-bar">
        <div className="archive-tabs" role="group" aria-label="浏览视频">
          <button aria-pressed={!grouped} onClick={() => setGrouped(false)}>往期视频<sup>{videos.length}</sup></button>
          <button aria-pressed={grouped} onClick={() => setGrouped(true)}>系列视频<sup>{series.length}</sup></button>
        </div>
        {!grouped && <div className="archive-tools">
          <label className="archive-search">
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="8.5" cy="8.5" r="6"/><path d="M13 13l5.5 5.5"/></svg>
            <input type="search" aria-label="搜索标题、地图或系列" placeholder="搜索标题、地图或系列" value={query} onChange={e => { setQuery(e.target.value); show(4); }}/>
          </label>
          <button onClick={() => { setOldest(!oldest); show(4); }} aria-label={oldest?'切换为最新优先':'切换为最早优先'}>{oldest?'最早优先 ↑':'最新优先 ↓'}</button>
        </div>}
      </div>
      {grouped ? <SeriesList current={current} choose={choose} onSelect={select}/> : <>
        <div className="archive-grid" aria-live="polite">
          {shown.map(v => <VideoCard video={v} key={v.id} onSelect={select}/>)}
        </div>
        {!results.length && <div className="empty">没找到相关视频<button onClick={() => setQuery('')}>清空搜索</button></div>}
        {results.length>4 && <div className="more">
          {shown.length<results.length
            ? <button onClick={() => show(results.length)}>查看全部<span>{shown.length} / {results.length}</span> ↓</button>
            : <button onClick={collapse}>收起视频 ↑</button>}
        </div>}
      </>}
    </div>
    {preview && <Preview video={preview} select={select} close={() => select(null)}
      list={(grouped ? current.list : results).filter(v => v.clip)}/>}
  </section>;
}
