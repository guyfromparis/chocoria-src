import UserAdvertisement from "../userAdvertisement";
import {createUseStyles} from "react-jss";

const useStyles = createUseStyles({
  forumColumn: {
  },
  forumContainer: {
    minWidth: '900px',
    '& button:not(:disabled)': {
      background: '#9a482b',
      border: '1px solid #89371a',
      color: '#1e1e1f',
      '&:hover': {
        background: '#c46646',
        borderColor: '#89371a',
      },
    },
    '& button:focus, & button:focus-visible': {
      outline: '2px solid #9a482b',
      outlineOffset: '1px',
      boxShadow: '0 0 0 3px rgba(136, 54, 25, 0.35)',
    },
    '& button:active': {
      background: '#9a482b',
      borderColor: '#89371a',
      color: '#1e1e1f',
    },
    '& a:focus-visible': {
      outline: '2px solid #9a482b',
      outlineOffset: '1px',
    },
    '& a:active': {
      color: '#89371a',
    },
    '& input:focus, & textarea:focus': {
      outline: '2px solid #9a482b',
      outlineOffset: '1px',
      borderColor: '#89371a',
      boxShadow: '0 0 0 3px rgba(136, 54, 25, 0.35)',
    },
    '& select:focus': {
      outline: '2px solid #9a482b',
      outlineOffset: '1px',
      borderColor: '#89371a',
      boxShadow: '0 0 0 3px rgba(136, 54, 25, 0.35)',
    },
  },
});

const ForumContainer = props => {
  const s = useStyles();
  return <div className={'container ' + s.forumContainer}>
    <div className='row'>
      <div className='col-10'>
        <UserAdvertisement type={1} />
        <div className='mt-4'>
          <div className='bg-white pt-2 pb-2'>
            {props.children}
          </div>
        </div>
      </div>
      <div className='col-2'>
        <UserAdvertisement type={2} />
      </div>
    </div>
  </div>
}

export default ForumContainer;