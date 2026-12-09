import React, { useEffect } from "react";
import { createUseStyles } from "react-jss";
import CreatorLink from "../creatorLink";
import AuthenticationStore from "../../stores/authentication";
import BuyButton from "./components/buyButton";
import BuyItemModal from "./components/buyItemModal";
import Favorite from "./components/favorite";
import ItemImage from "../itemImage";
import CatalogDetailsPage from "./stores/catalogDetailsPage";
import Recommendations from "./components/recommendations";
import ItemComments from "./components/itemComments";

const emptyDescriptionMessage = 'No description available.';
const filterTextForEmpty = str => {
  if (!str) return emptyDescriptionMessage;
  if (str.trim().length === 0) {
    return emptyDescriptionMessage;
  }
  if (!str.match(/[a-z0-9A-Z]+/g)) {
    return emptyDescriptionMessage;
  }
  return str;
}

const useStyles = createUseStyles({
  page: {
    boxSizing: 'border-box',
    width: '100%',
    minHeight: '100vh',
    padding: '16px 16px 48px',
    display: 'flex',
    justifyContent: 'center',
    background: '#e3e3e3',
  },
  content: {
    width: '100%',
    maxWidth: '970px',
  },
  catalogItemContainer: {
    boxSizing: 'border-box',
    width: '100%',
    maxWidth: '970px',
    height: 'fit-content',
    minHeight: 0,
    padding: '24px',
    border: '1px solid #d4d4d4',
    borderRadius: 0,
    background: '#fff',
    color: '#191919',
    fontFamily: '"Source Sans Pro", "Helvetica Neue", Arial, sans-serif',
    '@media (max-width: 575px)': {
      padding: '16px',
    },
  },
  itemLayout: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '24px',
    width: '100%',
    '@media (max-width: 760px)': {
      flexDirection: 'column',
    },
  },
  previewColumn: {
    width: '420px',
    flex: '0 0 420px',
    minWidth: 0,
    '@media (max-width: 760px)': {
      width: 'min(420px, 100%)',
      flex: '0 1 auto',
      alignSelf: 'center',
    },
  },
  thumbnailFrame: {
    boxSizing: 'border-box',
    width: '420px',
    height: '420px',
    maxWidth: '100%',
    aspectRatio: '1 / 1',
    overflow: 'hidden',
    border: '1px solid #dedede',
    background: '#fff',
    '& > img': {
      display: 'block',
      boxSizing: 'border-box',
      width: '100%',
      maxWidth: '400px',
      height: 'auto',
      margin: '0 auto',
      paddingTop: '20px',
    },
    '@media (max-width: 760px)': {
      width: '100%',
      height: 'auto',
    },
  },
  limitedBadgeRow: {
    display: 'flex',
    alignItems: 'center',
    marginTop: '12px',
    height: '24px',
    '& img': {
      display: 'block',
      width: '70px',
      height: '24px',
    },
  },
  favorite: {
    marginTop: '10px',
  },
  detailsColumn: {
    flex: '1 1 0',
    width: '100%',
    minWidth: 0,
  },
  title: {
    margin: 0,
    color: '#191919',
    fontSize: '32px',
    fontWeight: 400,
    lineHeight: 1.2,
    overflowWrap: 'anywhere',
    '@media (max-width: 575px)': {
      fontSize: '28px',
    },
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
  divider: {
    width: '100%',
    height: '1px',
    margin: '16px 0',
    border: 0,
    background: '#e3e3e3',
  },
  metadata: {
    marginTop: '20px',
  },
  metadataRow: {
    display: 'flex',
    alignItems: 'flex-start',
    marginBottom: '12px',
    fontSize: '16px',
    lineHeight: 1.45,
  },
  metadataLabel: {
    boxSizing: 'border-box',
    width: '110px',
    flex: '0 0 110px',
    color: '#b5b5b5',
  },
  metadataValue: {
    flex: '1 1 0',
    minWidth: 0,
    color: '#191919',
  },
  description: {
    margin: 0,
    padding: 0,
    color: '#191919',
    fontSize: '16px',
    lineHeight: 1.45,
    whiteSpace: 'pre-line',
    overflowWrap: 'anywhere',
  },
})

/**
 * CatalogDetails page
 * @param {{details: AssetDetailsEntry}} props
 * @returns
 */
const CatalogDetails = props => {
  const { details } = props;
  const authStore = AuthenticationStore.useContainer();
  const s = useStyles();
  const isLimited = details.itemRestrictions.includes('Limited');
  const isLimitedUnique = details.itemRestrictions.includes('LimitedUnique');
  const store = CatalogDetailsPage.useContainer();

  useEffect(() => {
    store.setDetails(props.details);
  }, [props]);

  useEffect(() => {
    if (!authStore.userId || !store.details) {
      return;
    }

    store.loadOwnedCopies(authStore.userId);
    if (store.isResellable) {
      store.loadResellers();
    }
  }, [store.details, authStore.userId]);

  if (!store.details) return null;

  const assetType = details.assetType;
  const typeValue = assetType === 32
    ? 'Package'
    : assetType === 8 || (assetType >= 41 && assetType <= 47)
      ? 'Accessory | Hat'
      : store.subCategoryDisplayName || 'Unknown';

  return <main className={s.page}>
    <div className={s.content}>
      <article className={s.catalogItemContainer}>
        <BuyItemModal />
        <div className={s.itemLayout}>
          <div className={s.previewColumn}>
            <div className={s.thumbnailFrame}>
              <ItemImage id={details.id} name={details.name} />
            </div>
            {(isLimited || isLimitedUnique) &&
              <div className={s.limitedBadgeRow}>
                <img
                  src={isLimitedUnique ? '/assets/limitedunique-overlay.png' : '/assets/limited-overlay.png'}
                  alt={isLimitedUnique ? 'Limited U' : 'Limited'}
                />
              </div>
            }
            <div className={s.favorite}>
              <Favorite assetId={details.id} favoriteCount={details.favoriteCount} />
            </div>
          </div>
          <div className={s.detailsColumn}>
            <header>
              <h1 className={s.title}>{details.name}</h1>
              <div className={s.creatorLine}>
                <span>By</span>
                <CreatorLink id={details.creatorTargetId} name={details.creatorName} type={details.creatorType} />
              </div>
            </header>
            <hr className={s.divider} />
            <BuyButton />
            <div className={s.metadata}>
              <div className={s.metadataRow}>
                <span className={s.metadataLabel}>Type</span>
                <span className={s.metadataValue}>{typeValue}</span>
              </div>
              <div className={s.metadataRow}>
                <span className={s.metadataLabel}>Genres</span>
                <span className={s.metadataValue}>All</span>
              </div>
              <div className={s.metadataRow}>
                <span className={s.metadataLabel}>Description</span>
                <p className={s.description}>{filterTextForEmpty(details.description)}</p>
              </div>
            </div>
          </div>
        </div>
      </article>
      <Recommendations assetId={details.id} assetType={details.assetType} />
      <ItemComments assetId={details.id} />
    </div>
  </main>
}

export default CatalogDetails;
