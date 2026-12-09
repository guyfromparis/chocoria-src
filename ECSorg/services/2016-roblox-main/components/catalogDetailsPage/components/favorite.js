import {useEffect, useState} from "react";
import {createFavorite, deleteFavorite, getIsFavorited} from "../../../services/catalog";
import authentication from "../../../stores/authentication";
import {createUseStyles} from "react-jss";

const useStyles = createUseStyles({
  wrapper: {
  },
  favoriteStar: {
    display: 'block',
    width: props => `${props.starSize}px`,
    height: props => `${props.starSize}px`,
    flex: props => `0 0 ${props.starSize}px`,
    fill: props => props.isFavorited ? '#edaa24' : 'none',
    stroke: '#edaa24',
    strokeWidth: 1.8,
    strokeLinejoin: 'round',
  },
  favoriteButton: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flex: '0 0 auto',
    padding: 0,
    border: 0,
    background: 'transparent',
    cursor: 'pointer',
  },
  favoriteCount: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    color: '#edaa24',
    fontSize: '16px',
    lineHeight: 1,
  },
});

const Favorite = props => {
  const {assetId} = props;
  const auth = authentication.useContainer();

  const [isFavorited, setIsFavorited] = useState(null);
  const [favoriteCount, setFavoriteCount] = useState(0);
  const [locked, setLocked] = useState(false);
  const s = useStyles({
    starSize: props.starSize || 18,
    isFavorited: isFavorited === true,
  });

  useEffect(() => {
    setIsFavorited(null);
    setFavoriteCount(props.favoriteCount);
    setLocked(false);

    if (auth.userId) {
      getIsFavorited({assetId, userId: auth.userId}).then(data => {
        setIsFavorited(!!data);
      }).catch(e => {
        // undefined/null response causes axios to incorrectly return network error :)
        setIsFavorited(false);
      })
    }
  }, [props.favoriteCount, props.assetId, auth.userId]);

  const star = <svg className={s.favoriteStar} viewBox='0 0 24 24' aria-hidden='true'>
    <path d='m12 2.5 2.94 5.96 6.58.96-4.76 4.64 1.12 6.56L12 17.52l-5.88 3.1 1.12-6.56-4.76-4.64 6.58-.96L12 2.5Z' />
  </svg>;

  const toggleFavorite = () => {
    if (locked) return;
    const wasFavorited = isFavorited;
    const nextFavorite = !wasFavorited;
    setLocked(true);
    setIsFavorited(nextFavorite);
    setFavoriteCount(nextFavorite ? favoriteCount + 1 : favoriteCount - 1);
    const request = nextFavorite
      ? createFavorite({userId: auth.userId, assetId})
      : deleteFavorite({userId: auth.userId, assetId});
    request.catch(error => {
      console.error('[error] could not update favorite', error);
      setIsFavorited(wasFavorited);
      setFavoriteCount(favoriteCount);
    }).finally(() => {
      setLocked(false);
    });
  };

  return <div className={s.wrapper}>
    <div className={s.favoriteCount}>
      {isFavorited === null
        ? star
        : <button
          className={s.favoriteButton}
          type='button'
          disabled={locked}
          aria-label={isFavorited ? 'Remove favorite' : 'Add favorite'}
          title={isFavorited ? 'Remove favorite' : 'Add favorite'}
          onClick={toggleFavorite}
        >
          {star}
        </button>
      }
      <span>{favoriteCount.toLocaleString()}</span>
    </div>
  </div>
}

export default Favorite;