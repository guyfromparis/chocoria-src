import React from "react";
import { createUseStyles } from "react-jss";

const useStyles = createUseStyles({
  frame: {
    display: 'block',
    width: '100%',
    height: '1000px',
    border: 0,
    '@media(max-width: 640px)': {
      height: '1350px',
    },
  },
});

const StaticPageFrame = props => {
  const s = useStyles();
  return <div className='container-fluid px-0'>
    <iframe className={s.frame} src={props.src} title={props.title}/>
  </div>
};

export default StaticPageFrame;
