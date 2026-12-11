import {createUseStyles} from "react-jss";

const useForumStyles = createUseStyles({
  header: {

  },
  headerRow: {
    background: 'var(--theme-forum-header, #9a482b)',
    '& th': {
      fontSize: '1.25rem',
      color: 'var(--theme-forum-header-text, #1e1e1f)',
      fontWeight: 500,
      paddingLeft: '0.25rem',
      paddingTop: '0.5rem',
      paddingBottom: '0.5rem',
    }
  },
  bodyRow: {
    background: '#f9f9f9',
    '&:hover': {
      background: 'var(--theme-forum-row-hover, #f4e8d9)',
    },
  },
  lastPostHeader: {
    minWidth: '110px',
  },
})

export default useForumStyles;