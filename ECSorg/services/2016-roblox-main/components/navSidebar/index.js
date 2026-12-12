import React, { useEffect, useState } from "react";
import { createUseStyles } from "react-jss";
import AuthenticationStore from "../../stores/authentication";
import NavigationStore from "../../stores/navigation";
import LinkEntry from "./components/linkEntry";
import request from "../../lib/request";

const useNavSideBarStyles = createUseStyles({
  container: {
    position: 'fixed',
    top: 0,
    left: 0,
    zIndex: 999,
  },
  card: {
    boxSizing: 'border-box',
    width: '195px',
    background: 'var(--theme-sidebar-bg, #883619)',
    color: 'var(--theme-sidebar-text, #ffeee2)',
    height: '100vh',
    paddingLeft: '10px',
    paddingRight: '10px',
  },
  username: {
    fontSize: '18px',
    paddingTop: '8px',
    paddingBottom: '5px',
    marginBottom: 0,
    color: 'var(--theme-sidebar-text, #ffeee2)',
  },
  divider: {
    borderBottom: '2px solid var(--theme-sidebar-divider, #9a482b)',
    height: '2px',
    width: '100%',
  },
  upgradeNowButton: {
    marginTop: '10px',
    background: 'var(--theme-accent, #9a482b)',
    fontSize: '15px',
    fontWeight: 500,
    width: '100%',
    paddingTop: '8px',
    paddingBottom: '8px',
    textAlign: 'center',
    color: 'var(--theme-sidebar-button-text, #ffeee2)',
    borderRadius: '4px',
    '&:hover': {
      background: 'var(--theme-accent-hover, #c46646)',
    },
  },
  events: {
    marginTop: '8px',
    maxHeight: 'calc(100vh - 530px)',
    overflowY: 'auto',
    overflowX: 'hidden',
  },
  eventsHeading: {
    color: '#b8b8b8',
    fontSize: '13px',
    fontWeight: 600,
    margin: '0 0 6px',
  },
  event: {
    marginBottom: '10px',
    overflowWrap: 'anywhere',
  },
  eventTopic: {
    color: 'var(--theme-sidebar-text, #ffeee2)',
    fontSize: '12px',
    fontWeight: 600,
    margin: '0 0 3px',
  },
  eventText: {
    color: 'var(--theme-sidebar-text, #ffeee2)',
    fontSize: '11px',
    lineHeight: 1.3,
    margin: '0 0 5px',
    whiteSpace: 'pre-wrap',
  },
  eventImage: {
    display: 'block',
    height: 'auto',
    maxWidth: '100%',
  },
  eventError: {
    color: '#b8b8b8',
    fontSize: '11px',
  },
});

const NavSideBar = props => {
  const authStore = AuthenticationStore.useContainer();
  const navStore = NavigationStore.useContainer();
  const mainNavBarRef = props.mainNavBarRef;
  const [events, setEvents] = useState([]);
  const [eventLoadError, setEventLoadError] = useState(false);
  const [dimensions, setDimensions] = useState({
    height: window.innerHeight,
    width: window.innerWidth
  })
  const s = useNavSideBarStyles();
  useEffect(() => {
    request('GET', '/apisite/events/v1')
      .then(response => setEvents(response.data))
      .catch(() => setEventLoadError(true));
  }, []);
  useEffect(() => {
    window.addEventListener('resize', () => {
      setDimensions({
        height: window.innerHeight,
        width: window.innerWidth
      });
    });
  }, []);
  const paddingTop = mainNavBarRef.current && mainNavBarRef.current.clientHeight + 'px' || 0;

  if (navStore.isSidebarOpen === false && dimensions.width <= 1300) {
    return null;
  }

  return <div className={s.container}>
    <div className={s.card} style={{ paddingTop: paddingTop }}>
      <p className={s.username}>{authStore.username}</p>
      <div className={s.divider} />
      <LinkEntry name='Home' url='/home' icon='icon-nav-home' />
      <LinkEntry name='Profile' url={'/users/' + authStore.userId + '/profile'} icon='icon-nav-profile' />
      <LinkEntry name='Messages' url='/My/Messages' icon='icon-nav-message' count={authStore.notificationCount.messages} />
      <LinkEntry name='Friends' url={'/users/' + authStore.userId + '/friends'} icon='icon-nav-friends' count={authStore.notificationCount.friendRequests} />
      <LinkEntry name='Character' url='/My/Character.aspx' icon='icon-nav-charactercustomizer' />
      <LinkEntry name='Inventory' url={'/users/' + authStore.userId + '/inventory'} icon='icon-nav-inventory' />
      <LinkEntry name='Trade' url='/My/Trades.aspx' icon='icon-nav-trade' count={authStore.notificationCount.trades} />
      <LinkEntry name='Groups' url='/My/Groups.aspx' icon='icon-nav-group' />
      <LinkEntry name='Forums' url='/Forum/Default.aspx' icon='icon-nav-forum' />
      <LinkEntry name='Promo Codes' url='/promotions' icon='icon-nav-shop' />
      <LinkEntry name='Blog' url='/internal/updates' icon='icon-nav-blog' fullPageNavigation />
      <a href='/internal/membership'><p className={s.upgradeNowButton}>Upgrade Now</p></a>
      <div className={s.events} aria-label='Events'>
        <p className={s.eventsHeading}>Events</p>
        {eventLoadError && <p className={s.eventError}>Unable to load events.</p>}
        {!eventLoadError && events.length === 0 && <p className={s.eventError}>No events right now.</p>}
        {events.map(siteEvent => <div className={s.event} key={siteEvent.id}>
          <p className={s.eventTopic}>{siteEvent.topic}</p>
          <p className={s.eventText}>{siteEvent.text}</p>
          <img className={s.eventImage} src={siteEvent.imageUrl} alt={siteEvent.topic} />
        </div>)}
      </div>
    </div>
  </div>
}

export default NavSideBar;