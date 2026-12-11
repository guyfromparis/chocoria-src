import UserAdvertisement from "../userAdvertisement";
import {createUseStyles} from "react-jss";

const useStyles = createUseStyles({
  forumColumn: {
  },
  forumContainer: {
    minWidth: 0,
    width: '100%',
    '& button:not(:disabled)': {
      background: 'var(--theme-accent, #9a482b)',
      border: '1px solid var(--theme-accent-border, #89371a)',
      color: 'var(--theme-accent-text, #1e1e1f)',
      '&:hover': {
        background: 'var(--theme-accent-hover, #c46646)',
        borderColor: 'var(--theme-accent-border, #89371a)',
      },
    },
    '& button:focus, & button:focus-visible': {
      outline: '2px solid var(--theme-accent, #9a482b)',
      outlineOffset: '1px',
      boxShadow: '0 0 0 3px var(--theme-focus-shadow, rgba(136, 54, 25, 0.35))',
    },
    '& button:active': {
      background: 'var(--theme-accent, #9a482b)',
      borderColor: 'var(--theme-accent-border, #89371a)',
      color: 'var(--theme-accent-text, #1e1e1f)',
    },
    '& a:focus-visible': {
      outline: '2px solid var(--theme-accent, #9a482b)',
      outlineOffset: '1px',
    },
    '& a:active': {
      color: 'var(--theme-accent-border, #89371a)',
    },
    '& input:focus, & textarea:focus': {
      outline: '2px solid var(--theme-accent, #9a482b)',
      outlineOffset: '1px',
      borderColor: 'var(--theme-accent-border, #89371a)',
      boxShadow: '0 0 0 3px var(--theme-focus-shadow, rgba(136, 54, 25, 0.35))',
    },
    '& select:focus': {
      outline: '2px solid var(--theme-accent, #9a482b)',
      outlineOffset: '1px',
      borderColor: 'var(--theme-accent-border, #89371a)',
      boxShadow: '0 0 0 3px var(--theme-focus-shadow, rgba(136, 54, 25, 0.35))',
    },
  },
  forumMainColumn: {
    '@media (max-width: 767.98px)': {
      width: '100%',
      maxWidth: '100%',
      flex: '0 0 100%',
    },
  },
  forumAdColumn: {
    '@media (max-width: 767.98px)': {
      display: 'none',
    },
  },
  forumContent: {
    overflowX: 'auto',
  },
});

const ForumContainer = props => {
  const s = useStyles();
  return <div className={'container ' + s.forumContainer}>
    <div className='row'>
      <div className={'col-10 ' + s.forumMainColumn}>
        <UserAdvertisement type={1} />
        <div className='mt-4'>
          <div className={'bg-white pt-2 pb-2 ' + s.forumContent}>
            {props.children}
          </div>
        </div>
      </div>
      <div className={'col-2 ' + s.forumAdColumn}>
        <UserAdvertisement type={2} />
      </div>
    </div>
  </div>
}

export default ForumContainer;