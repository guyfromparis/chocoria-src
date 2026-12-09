import dayjs from "dayjs";
import React, { useEffect, useState } from "react";
import { createUseStyles } from "react-jss";
import { getItemUrl } from "../../services/catalog";
import Tickets from "../tickets";
import thumbnailStore from "../../stores/thumbnailStore";
import Link from "../link";

const useStyles = createUseStyles({
  link: {
    display: 'block',
    minWidth: 0,
    color: '#555',
    textDecoration: 'none',
    '&:hover': {
      color: '#555',
      textDecoration: 'none',
    },
  },
  card: {
    position: 'relative',
    minWidth: 0,
    overflow: 'hidden',
    border: '1px solid #e3e3e3',
    backgroundColor: '#fff',
  },
  thumbnail: {
    position: 'relative',
    width: '100%',
    aspectRatio: '1 / 1',
    overflow: 'hidden',
    borderBottom: '1px solid #e6e6e6',
    backgroundColor: '#fff',
  },
  image: {
    display: 'block',
    width: '100%',
    height: '100%',
    objectFit: 'contain',
  },
  badges: {
    position: 'absolute',
    zIndex: 1,
    top: '6px',
    right: '6px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: '3px',
  },
  newBadge: {
    padding: '3px 6px',
    backgroundColor: '#ed8e00',
    color: '#fff',
    fontSize: '12px',
    lineHeight: 1.2,
  },
  timerBadge: {
    display: 'inline-flex',
    width: '26px',
    height: '22px',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#d52d28',
    color: '#fff',
    fontSize: '17px',
    lineHeight: 1,
  },
  limitedBadge: {
    position: 'absolute',
    zIndex: 1,
    bottom: '0',
    left: '0',
    display: 'block',
    width: '70px',
    height: '24px',
  },
  details: {
    minWidth: 0,
    padding: '7px 7px 8px',
  },
  name: {
    overflow: 'hidden',
    margin: '0 0 3px',
    color: '#555',
    fontSize: '16px',
    fontWeight: 400,
    lineHeight: 1.25,
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  remaining: {
    margin: '0 0 3px',
    color: '#666',
    fontSize: '12px',
    lineHeight: 1.2,
  },
  price: {
    display: 'flex',
    minHeight: '16px',
    alignItems: 'center',
    color: '#32a76c',
    fontSize: '14px',
    lineHeight: 1.2,
  },
  priceText: {
    color: '#32a76c',
  },
  ticketPrice: {
    display: 'flex',
    minHeight: '16px',
    alignItems: 'center',
  },
  priceIcon: {
    display: 'inline-block',
    width: '18px',
    height: '16px',
    marginRight: '3px',
    background: 'url("/assets/robux-icon.png") no-repeat center / contain',
  },
  offsale: {
    color: '#777',
    fontSize: '13px',
  },
});

const formatPrice = value => Number(value).toLocaleString();

const Price = ({ item, s }) => {
  const hasRobuxPrice = item.price !== null && typeof item.price !== 'undefined';
  const isLimited = item.itemRestrictions && (
    item.itemRestrictions.includes('Limited') ||
    item.itemRestrictions.includes('LimitedUnique')
  );
  const resalePrice = item.lowestPrice;

  if (item.isForSale && item.price === 0) {
    return <span className={s.priceText}>Free</span>;
  }

  if (item.isForSale && hasRobuxPrice) {
    return <span className={s.price}>
      <span className={s.priceIcon} aria-hidden='true'/>
      {formatPrice(item.price)}
    </span>;
  }

  if (isLimited && typeof resalePrice !== 'undefined' && resalePrice !== null) {
    return <span className={s.price}>
      <span className={s.priceIcon} aria-hidden='true'/>
      {formatPrice(resalePrice)}
    </span>;
  }

  if (isLimited && hasRobuxPrice) {
    return <span className={s.price}>
      <span className={s.priceIcon} aria-hidden='true'/>
      {formatPrice(item.price)}
    </span>;
  }

  if (item.isForSale) {
    return null;
  }

  return <span className={s.offsale}>Offsale</span>;
};

const CatalogPageCard = item => {
  const s = useStyles();
  const thumbs = thumbnailStore.useContainer();
  const [image, setImage] = useState(thumbs.getPlaceholder());
  const restrictions = item.itemRestrictions || [];
  const isLimited = restrictions.includes('Limited');
  const isLimitedUnique = restrictions.includes('LimitedUnique');
  const isNew = item.createdAt ? dayjs(item.createdAt).isAfter(dayjs().subtract(2, 'days')) : false;
  const isTimedItem = Boolean(item.isForSale && item.offsaleDeadline);
  const remaining = Number(item.unitsAvailableForConsumption);

  useEffect(() => {
    setImage(thumbs.getAssetThumbnail(item.id));
  }, [item.id, thumbs.thumbnails]);

  return <Link href={getItemUrl({ assetId: item.id, name: item.name })}>
    <a className={s.link}>
      <article className={s.card}>
        <div className={s.thumbnail}>
          <img
            alt={item.name}
            className={s.image}
            src={image}
            onError={event => {
              if (event.currentTarget.src !== thumbs.getPlaceholder()) {
                setImage(thumbs.getPlaceholder());
              }
            }}
          />
          <div className={s.badges}>
            {isNew && <span className={s.newBadge}>New</span>}
            {isTimedItem && <span className={s.timerBadge} role='img' aria-label='Limited time offer' title='Limited time offer'>◴</span>}
          </div>
          {isLimitedUnique && <img className={s.limitedBadge} src='/assets/limitedunique-overlay.png' alt='Limited U'/>}
          {!isLimitedUnique && isLimited && <img className={s.limitedBadge} src='/assets/limited-overlay.png' alt='Limited'/>}
        </div>
        <div className={s.details}>
          <p className={s.name} title={item.name}>{item.name}</p>
          {Number.isFinite(remaining) && remaining > 0 && <p className={s.remaining}>Remaining: {remaining.toLocaleString()}</p>}
          <div className={s.price}><Price item={item} s={s}/></div>
          {item.isForSale && item.price !== 0 && item.priceTickets !== null && typeof item.priceTickets !== 'undefined' &&
            <div className={s.ticketPrice}><Tickets>{formatPrice(item.priceTickets)}</Tickets></div>}
        </div>
      </article>
    </a>
  </Link>;
};

export default CatalogPageCard;
