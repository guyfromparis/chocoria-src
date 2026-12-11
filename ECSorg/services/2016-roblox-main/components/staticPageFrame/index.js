import React from "react";
import { createUseStyles } from "react-jss";

const useStyles = createUseStyles({
  page: {
    marginTop: '-16px',
  },
  frame: {
    display: 'block',
    width: '100%',
    height: '1000px',
    border: 0,
    backgroundColor: '#e5e5e5',
    '@media(max-width: 640px)': {
      height: '1350px',
    },
  },
});

const StaticPageFrame = props => {
  const s = useStyles();
  return <div className={`container-fluid px-0 ${s.page}`}>
    <iframe className={s.frame} src={props.src} title={props.title}/>
  </div>
};

export default StaticPageFrame;
