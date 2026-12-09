import { createUseStyles } from "react-jss"

const useStyles = createUseStyles({
  main: {
    minHeight: '95vh',
    boxSizing: 'border-box',
    paddingTop: '56px',
    paddingBottom: '48px',
  }
})

const MainWrapper = ({ children }) => {
  const s = useStyles();
  return <div className={s.main}>
    {children}
  </div>
}

export default MainWrapper;