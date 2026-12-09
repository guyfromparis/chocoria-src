import React, { useEffect } from "react";
import { createUseStyles } from "react-jss";
import GameDetailsStore from "./stores/gameDetailsStore";
import GameThumbnails from "./components/gameThumbnails";
import PlayButton from "./components/playButton";
import Vote from "./components/vote";
import Favorite from "../catalogDetailsPage/components/favorite";
import Comments from "./components/comments";
import CreatorLink from "../creatorLink";
import Recommendations from "./components/recommendations";

const useStyles = createUseStyles({
  page: {
    boxSizing: 'border-box',
    width: '100%',
    minHeight: '100vh',
    padding: '24px 16px 48px',
    background: '#e3e3e3',
  },
  content: {
    width: '100%',
    maxWidth: '970px',
    margin: '0 auto',
  },
  gameCard: {
    boxSizing: 'border-box',
    display: 'flex',
    alignItems: 'stretch',
    gap: '24px',
    width: '100%',
    padding: '20px',
    border: '1px solid #d8d8d8',
    borderRadius: 0,
    background: '#fff',
    '@media (max-width: 760px)': {
      flexDirection: 'column',
    },
  },
  thumbnailColumn: {
    flex: '1 1 0',
    minWidth: 0,
  },
  detailsColumn: {
    boxSizing: 'border-box',
    display: 'flex',
    flex: '0 0 300px',
    flexDirection: 'column',
    justifyContent: 'space-between',
    minWidth: 0,
    minHeight: '100%',
    '@media (max-width: 760px)': {
      flex: '1 1 auto',
      minHeight: '300px',
    },
  },
  header: {
    minWidth: 0,
  },
  title: {
    margin: 0,
    color: '#191919',
    fontSize: '32px',
    fontWeight: 400,
    lineHeight: 1.15,
    overflowWrap: 'anywhere',
  },
  creatorLine: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    marginTop: '6px',
    color: '#b5b5b5',
    fontSize: '16px',
    lineHeight: 1.2,
    '& a': {
      color: '#168cf0',
      textDecoration: 'none',
      '&:hover': {
        textDecoration: 'underline',
      },
    },
  },
  verifiedBadge: {
    display: 'inline-flex',
    width: '14px',
    height: '14px',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '2px',
    background: '#168cf0',
    color: '#fff',
    fontSize: '10px',
    fontWeight: 700,
    lineHeight: 1,
  },
  playArea: {
    display: 'flex',
    flex: '1 1 auto',
    alignItems: 'center',
    padding: '20px 0',
  },
  social: {
    width: '100%',
  },
  divider: {
    height: '1px',
    marginBottom: '12px',
    background: '#e3e3e3',
  },
  socialRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '4px',
    minHeight: '32px',
  },
  sectionTitle: {
    margin: '24px 0 12px',
    color: '#191919',
    fontSize: '20px',
    fontWeight: 400,
    lineHeight: 1.3,
  },
  commentsContainer: {
    boxSizing: 'border-box',
    width: '100%',
    padding: '20px',
    border: '1px solid #d8d8d8',
    borderRadius: 0,
    background: '#fff',
  },
  '@media (max-width: 575px)': {
    page: {
      padding: '16px 10px',
    },
    gameCard: {
      padding: '16px',
    },
    title: {
      fontSize: '28px',
    },
    commentsContainer: {
      padding: '14px',
    },
  },
});

const GameDetails = props => {
  const { details } = props;
  const s = useStyles();
  const store = GameDetailsStore.useContainer();

  useEffect(() => {
    store.setDetails(details);
  }, [details]);

  if (!store.details) return null;

  const universe = store.universeDetails;
  const favoriteCount = universe ? universe.favoritedCount : details.favoriteCount || 0;
  const universeId = universe && universe.id;

  return <main className={s.page}>
    <div className={s.content}>
      <article className={s.gameCard}>
        <div className={s.thumbnailColumn}>
          <GameThumbnails />
        </div>
        <section className={s.detailsColumn}>
          <header className={s.header}>
            <h1 className={s.title}>{details.name}</h1>
            <div className={s.creatorLine}>
              <span>By</span>
              <CreatorLink id={details.creatorTargetId} name={details.creatorName} type={details.creatorType} />
              {details.creatorHasVerifiedBadge &&
                <span className={s.verifiedBadge} aria-label='Verified creator'>✓</span>
              }
            </div>
          </header>
          <div className={s.playArea}>
            <PlayButton placeId={details.id} />
          </div>
          <div className={s.social}>
            <div className={s.divider} />
            <div className={s.socialRow}>
              <Favorite assetId={details.id} favoriteCount={favoriteCount} starSize={20} />
              <Vote />
            </div>
          </div>
        </section>
      </article>
      <h2 className={s.sectionTitle}>Comments</h2>
      <section className={s.commentsContainer} aria-label='Comments'>
        <Comments assetId={details.id} />
      </section>
      <Recommendations universeId={universeId} />
    </div>
  </main>;
}

export default GameDetails;
