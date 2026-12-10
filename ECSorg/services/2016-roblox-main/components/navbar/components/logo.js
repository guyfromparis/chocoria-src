import { createUseStyles } from "react-jss";
import NavigationStore from "../../../stores/navigation";

const useLogoStyles = createUseStyles({
  imgDesktop: {
    width: '118px',
    height: '30px',
    backgroundImage: `url(/img/roblox_logo.svg)`,
    backgroundSize: '118px 30px',
    filter: 'brightness(1.15)',
    display: 'none',
    '@media(min-width: 1301px)': {
      display: 'block',
    },
  },
  imgMobile: {
    backgroundImage: `url(/img/roblox_logo.svg)`,
    width: '92px',
    height: '23px',
    display: 'block',
    backgroundSize: '92px 23px',
    filter: 'brightness(1.15)',
    '@media(min-width: 1301px)': {
      display: 'none',
    },
  },
  imgMobileWrapper: {
    marginLeft: '40px',
  },
  col: {
    maxWidth: '140px',
  },
  openSideNavMobile: {
    display: 'none',
    '@media(max-width: 1300px)': {
      display: 'block',
      float: 'left',
      height: '30px',
      width: '30px',
      cursor: 'pointer',
      position: 'relative',
      backgroundImage: 'none',
      backgroundPosition: 'initial',
      '&::before': {
        content: '""',
        position: 'absolute',
        left: '4px',
        top: '8px',
        width: '22px',
        height: '2px',
        backgroundColor: '#ffeee2',
        boxShadow: '0 6px 0 #ffeee2, 0 12px 0 #ffeee2',
      },
    },
  },
});
const Logo = () => {
  const s = useLogoStyles();
  const navStore = NavigationStore.useContainer();

  return <div className={`${s.col} col-2 col-lg-2`}>
    <div className={s.openSideNavMobile + ' icon-menu'} onClick={() => {
      navStore.setIsSidebarOpen(!navStore.isSidebarOpen);
    }}></div>
    <div className={s.imgDesktop}></div>
    <div className={s.imgMobileWrapper}>
      <div className={s.imgMobile}></div>
    </div>
  </div>
}

export default Logo;