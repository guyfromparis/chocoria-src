import React, { useEffect, useRef } from "react";
import { createUseStyles } from "react-jss";

const useStyles = createUseStyles({
  page: {
    marginTop: '-16px',
    minHeight: '100vh',
    backgroundColor: '#e5e5e5',
  },
  frame: {
    display: 'block',
    width: '100%',
    height: '100vh',
    border: 0,
    backgroundColor: '#e5e5e5',
  },
});

const StaticPageFrame = props => {
  const s = useStyles();
  const frameRef = useRef(null);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    let resizeObserver;
    const resizeFrame = () => {
      const document = frame.contentDocument;
      const body = document?.body;
      if (!document || document.readyState !== 'complete' || document.URL === 'about:blank' || !body) return;

      frame.style.height = `${Math.max(body.scrollHeight, body.offsetHeight)}px`;
      if (!resizeObserver && typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(resizeFrame);
        resizeObserver.observe(body);
      }
    };
    const handleFrameLoad = () => window.requestAnimationFrame(resizeFrame);

    frame.addEventListener('load', handleFrameLoad);
    window.addEventListener('resize', resizeFrame);
    resizeFrame();

    return () => {
      frame.removeEventListener('load', handleFrameLoad);
      window.removeEventListener('resize', resizeFrame);
      resizeObserver?.disconnect();
    };
  }, []);

  return <div className={`container-fluid px-0 ${s.page}`}>
    <iframe ref={frameRef} className={s.frame} src={props.src} title={props.title}/>
  </div>
};

export default StaticPageFrame;
