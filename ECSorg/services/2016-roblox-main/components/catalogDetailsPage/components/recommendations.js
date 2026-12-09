import { useEffect, useState } from "react";
import { createUseStyles } from "react-jss";
import { getItemUrl, getRecommendations } from "../../../services/catalog";
import CreatorLink from "../../creatorLink";
import ItemImage from "../../itemImage";
import Link from "../../link";

const useStyles = createUseStyles({
  section: {
    marginTop: '24px',
  },
  heading: {
    margin: '0 0 12px',
    color: '#191919',
    fontSize: '20px',
    fontWeight: 400,
    lineHeight: 1.3,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
    gap: '12px',
    '@media (max-width: 760px)': {
      gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
    },
    '@media (max-width: 480px)': {
      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    },
  },
  card: {
    minWidth: 0,
    overflow: 'hidden',
    border: '1px solid #d8d8d8',
    background: '#fff',
    color: '#191919',
  },
  thumbnail: {
    boxSizing: 'border-box',
    width: '100%',
    aspectRatio: '1 / 1',
    overflow: 'hidden',
    borderBottom: '1px solid #e3e3e3',
    background: '#fff',
    '& img': {
      display: 'block',
      boxSizing: 'border-box',
      width: '100%',
      height: '100%',
      maxWidth: 'none',
      paddingTop: '0 !important',
      objectFit: 'contain',
    },
  },
  details: {
    display: 'flex',
    minHeight: '76px',
    flexDirection: 'column',
    padding: '8px',
  },
  name: {
    display: 'block',
    overflow: 'hidden',
    color: '#00a2ff',
    fontSize: '13px',
    lineHeight: 1.25,
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  creator: {
    overflow: 'hidden',
    marginTop: '3px',
    color: '#999',
    fontSize: '11px',
    lineHeight: 1.25,
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    '& a': {
      color: '#999',
    },
  },
  price: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    marginTop: 'auto',
    paddingTop: '7px',
    color: '#287f42',
    fontSize: '13px',
    lineHeight: 1.2,
  },
  robux: {
    display: 'inline-block',
    width: '18px',
    height: '18px',
    background: 'url("/assets/robux-icon.png") no-repeat center / contain',
  },
  feedback: {
    margin: 0,
    color: '#777',
    fontSize: '13px',
  },
  error: {
    color: '#b42318',
  },
});

/**
 * Recommendations based off the {assetId}
 * @param {{assetId: number; assetType: number;}} props 
 */
const Recommendations = props => {
  const s = useStyles();
  const [recommendations, setRecommendations] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    setRecommendations(null);
    setError(null);
    getRecommendations({
      assetId: props.assetId,
      assetTypeId: props.assetType,
      limit: 7,
    }).then(result => {
      if (active) setRecommendations(Array.isArray(result.data) ? result.data.slice(0, 7) : []);
    }).catch(loadError => {
      console.error('[error] could not load recommended items', loadError);
      if (active) {
        setError(null);
        setRecommendations([]);
      }
    });

    return () => {
      active = false;
    };
  }, [props.assetId, props.assetType]);

  return <section className={s.section} aria-labelledby='recommended-items-heading'>
    <h2 className={s.heading} id='recommended-items-heading'>Recommended Items</h2>
    {error && <p className={s.feedback + ' ' + s.error} role='alert'>{error}</p>}
    {recommendations && recommendations.length > 0 &&
      <div className={s.grid}>
        {recommendations.map(recommendation => {
          const item = recommendation.item;
          const creator = recommendation.creator || {};
          const price = item.price ?? item.lowestPrice;
          return <article className={s.card} key={item.assetId}>
            <Link href={getItemUrl({ assetId: item.assetId, name: item.name })}>
              <a aria-label={item.name}>
                <div className={s.thumbnail}>
                  <ItemImage id={item.assetId} name={item.name} />
                </div>
              </a>
            </Link>
            <div className={s.details}>
              <Link href={getItemUrl({ assetId: item.assetId, name: item.name })}>
                <a className={s.name} title={item.name}>{item.name}</a>
              </Link>
              <div className={s.creator} title={creator.name ? `By ${creator.name}` : 'By Roblox'}>
                By {creator.name
                  ? <CreatorLink id={creator.creatorId} type={creator.creatorType} name={creator.name} />
                  : 'Roblox'}
              </div>
              <div className={s.price}>
                {Number(price) > 0
                  ? <>
                    <span className={s.robux} aria-hidden='true' />
                    <span>{Number(price).toLocaleString()}</span>
                  </>
                  : 'Free'
                }
              </div>
            </div>
          </article>;
        })}
      </div>
    }
    {recommendations && recommendations.length === 0 && <p className={s.feedback}>No recommended items available.</p>}
    {!recommendations && !error && <p className={s.feedback}>Loading recommended items...</p>}
  </section>;
}

export default Recommendations;