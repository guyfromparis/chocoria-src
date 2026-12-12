import { useEffect, useState } from "react";
import { createUseStyles } from "react-jss";
import NavigationStore from "../../../stores/navigation";
import {
  alternatePreference,
  getLogoPreference,
  logoPreferenceChangedEvent,
} from "../../../services/logoPreference";

const useLogoStyles = createUseStyles({
  imgDesktop: {
    width: '160px',
    height: '40px',
    backgroundSize: '160px 40px',
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'center',
    filter: 'brightness(1.15)',
    display: 'none',
    '@media(min-width: 1301px)': {
      display: 'block',
    },
  },
  imgMobile: {
    width: '92px',
    height: '23px',
    display: 'block',
    backgroundSize: '92px 23px',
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
    maxWidth: '180px',
    display: 'flex',
    alignItems: 'center',
    height: '40px',
    gap: '10px',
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
    const updateLogoPreference = () => setLogoPreference(getLogoPreference());
    updateLogoPreference();
    window.addEventListener(logoPreferenceChangedEvent, updateLogoPreference);
    window.addEventListener('storage', updateLogoPreference);
    return () => {
      window.removeEventListener(logoPreferenceChangedEvent, updateLogoPreference);
      window.removeEventListener('storage', updateLogoPreference);
    };
  }, []);

  const alternateLogo = logoPreference === alternatePreference;
  const fullLogo = alternateLogo ? '/img/roblox_logo2.svg' : '/img/roblox_logo.svg';
  const compactLogo = alternateLogo ? '/img/logo_R.png' : '/img/logo_r.svg';
  const isCollapsed = !navStore.isSidebarOpen;

  return <div className={`${s.col} col-2 col-lg-2`}>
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