import { useEffect, useState } from "react";
import { createUseStyles } from "react-jss";
import NavigationStore from "../../../stores/navigation";
import {
  alternatePreference,
  getLogoPreference,
} from "../../../services/logoPreference";

const useLogoStyles = createUseStyles({
  imgDesktop: {
    width: '140px',
    height: '35px',
    backgroundSize: '140px 35px',
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'center',
    filter: 'brightness(1.15)',
    display: 'none',
    '@media(min-width: 1301px)': {
      display: 'block',
    },
  },
  imgMobile: {
    width: '112px',
    height: '28px',
    display: 'block',
    backgroundSize: '112px 28px',
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'center',
    filter: 'brightness(1.15)',
    '@media(min-width: 1301px)': {
      display: 'none',
    },
  },
  imgMobileWrapper: {
    display: 'flex',
    alignItems: 'center',
  },
  col: {
    maxWidth: 'none',
    display: 'flex',
    alignItems: 'center',
    height: '40px',
    gap: '16px',
  },
  openSideNavMobile: {
    display: 'block',
    height: '30px',
    width: '30px',
    cursor: 'pointer',
    position: 'relative',
    flex: '0 0 30px',
    lineHeight: '30px',
    textAlign: 'center',
    '@media(min-width: 992px)': {
      display: 'none',
    },
  },
  collapsedSidebarLogo: {
    width: '40px',
    height: '40px',
    backgroundSize: 'contain',
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'center',
  },
});
const Logo = () => {
  const s = useLogoStyles();
  const navStore = NavigationStore.useContainer();
  const [logoPreference, setLogoPreference] = useState('default');

  useEffect(() => {
    setLogoPreference(getLogoPreference());
  }, []);

  const alternateLogo = logoPreference === alternatePreference;
  const fullLogo = alternateLogo ? '/img/roblox_logo2.svg' : '/img/roblox_logo.svg';
  const compactLogo = alternateLogo ? '/img/logo_R.png' : '/img/logo_r.svg';
  const isCollapsed = !navStore.isSidebarOpen;

  return <div className={`${s.col} col-5 col-lg-3`}>
    <div
      className={`${s.openSideNavMobile} icon-nav-menu`}
      role='button'
      tabIndex={0}
      aria-label='Toggle navigation sidebar'
      aria-expanded={navStore.isSidebarOpen}
      onClick={() => navStore.setIsSidebarOpen(!navStore.isSidebarOpen)}
      onKeyDown={event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          navStore.setIsSidebarOpen(!navStore.isSidebarOpen);
        }
      }}
    />
    <div
      className={`${s.imgDesktop} ${isCollapsed ? s.collapsedSidebarLogo : ''}`}
      style={{ backgroundImage: `url(${isCollapsed ? compactLogo : fullLogo})` }}
    ></div>
    <div className={s.imgMobileWrapper}>
      <div
        className={`${s.imgMobile} ${isCollapsed ? s.collapsedSidebarLogo : ''}`}
        style={{ backgroundImage: `url(${isCollapsed ? compactLogo : fullLogo})` }}
      ></div>
    </div>
  </div>
}

export default Logo;