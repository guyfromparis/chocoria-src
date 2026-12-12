import { createUseStyles } from "react-jss"
import AuthenticationStore from "../../stores/authentication";

const useStyles = createUseStyles({
  main: {
    minHeight: '95vh',
    boxSizing: 'border-box',
    paddingTop: '56px',
    paddingBottom: '48px',
  },
  desktopSidebarOffset: {
    '@media(min-width: 1301px)': {
      paddingLeft: '195px',
    },
  }
})

const MainWrapper = ({ children }) => {
  const s = useStyles();
  const authStore = AuthenticationStore.useContainer();
  return <div className={`${s.main} ${authStore.isAuthenticated ? s.desktopSidebarOffset : ''}`}>
    {children}
  </div>
}

export default MainWrapper;