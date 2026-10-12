import React from 'react';

export default function MotionTitle({ as: Tag = 'h2', first, second }) {
  return <Tag><span className="title-mask"><span className="title-line">{first}</span></span><span className="title-mask"><span className="title-line">{second}</span></span></Tag>;
}
