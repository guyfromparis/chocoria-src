import { createUseStyles } from "react-jss"
import { useRouter } from "next/router";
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
  const router = useRouter();
  const shouldOffsetForSidebar = authStore.isAuthenticated && !router.pathname.startsWith('/catalog');
  return <div className={`${s.main} ${shouldOffsetForSidebar ? s.desktopSidebarOffset : ''}`}>
    {children}
  </div>
}

export default MainWrapper;