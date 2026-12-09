import React from "react";
import { createUseStyles } from "react-jss";
import AuthenticationStore from "../../../stores/authentication";
import ActionButton from "../../actionButton";
import Tickets from "../../tickets";
import CatalogDetailsPage from "../stores/catalogDetailsPage";
import CatalogDetailsPageModal from "../stores/catalogDetailsPageModal";

const useStyles = createUseStyles({
  wrapper: {
    width: '100%',
  },
  purchaseRow: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    width: '100%',
  },
  priceLabel: {
    boxSizing: 'border-box',
    width: '110px',
    flex: '0 0 110px',
    paddingTop: '6px',
    color: '#b5b5b5',
    fontSize: '16px',
    lineHeight: 1.4,
  },
  priceBlock: {
    flex: '1 1 0',
    minWidth: 0,
    paddingTop: '4px',
  },
  priceLine: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    minHeight: '32px',
    color: '#4caf62',
    fontSize: '26px',
    lineHeight: 1.2,
  },
  robuxIcon: {
    display: 'inline-block',
    width: '24px',
    height: '24px',
    flex: '0 0 24px',
    background: 'url("/assets/robux-icon.png") no-repeat center / contain',
  },
  ticketLine: {
    display: 'flex',
    alignItems: 'center',
    minHeight: '32px',
    '& > span:first-child': {
      width: '24px',
      height: '24px',
      margin: 0,
      backgroundSize: 'contain',
    },
    '& > span:last-child': {
      color: '#4caf62',
      fontSize: '26px',
      lineHeight: 1.2,
    },
  },
  resellersLink: {
    display: 'inline-block',
    marginTop: '4px',
    color: '#168cf0',
    fontSize: '14px',
    lineHeight: 1.2,
  },
  actions: {
    display: 'flex',
    flex: '0 0 170px',
    flexDirection: 'column',
    gap: '8px',
  },
  action: {
    width: '170px',
    height: '46px',
    flex: '0 0 46px',
    '& button': {
      boxSizing: 'border-box',
      width: '170px !important',
      height: '46px !important',
      margin: 0,
      padding: '0 !important',
      border: '0 !important',
      borderRadius: '3px !important',
      background: '#02b757 !important',
      color: '#fff !important',
      opacity: '1 !important',
      fontSize: '24px !important',
      fontWeight: '400 !important',
      lineHeight: '44px !important',
      boxShadow: 'none !important',
      '&:hover:not(:disabled)': {
        background: '#00a94f !important',
      },
    },
  },
  '@media (max-width: 575px)': {
    purchaseRow: {
      flexWrap: 'wrap',
    },
    priceBlock: {
      flex: '1 1 calc(100% - 110px)',
    },
    actions: {
      marginTop: '12px',
      marginLeft: '110px',
    },
  },
});

const BestPrice = props => {
  const s = useStyles();
  const store = CatalogDetailsPage.useContainer();
  const lowestSeller = store.getPurchaseDetails();
  if (!lowestSeller) {
    return <span>No one is currently selling this item.</span>;
  }

  return <div className={s.priceLine}>
    <span className={s.robuxIcon} aria-hidden='true' />
    {Number(lowestSeller.price).toLocaleString()}
  </div>;
}

const BuyAction = props => {
  const s = useStyles();
  const currency = props.currency;
  const store = CatalogDetailsPage.useContainer();
  const authenticationStore = AuthenticationStore.useContainer();
  const modalStore = CatalogDetailsPageModal.useContainer();
  const productInfo = store.getPurchaseDetails();
  const auth = AuthenticationStore.useContainer();

  if (store.ownedCopies === null) return null;

  const isOwned = store.ownedCopies.length !== 0;
  const isResaleItem = store.isResellable;
  const isDisabled = !isResaleItem && !store.details.isForSale ||
    (isOwned && !isResaleItem) ||
    (isResaleItem && (!productInfo || productInfo.sellerId === authenticationStore.userId));
  const tooltipTitle = isOwned ? 'You already own this item.' : 'This item is not for sale';

  return <ActionButton
    divClassName={s.action}
    onClick={e => {
      modalStore.openPurchaseModal(store.getPurchaseDetails(), auth.robux, auth.tix, currency);
    }}
    label='Buy'
    disabled={isDisabled}
    tooltipText={tooltipTitle}
  />;
}

const BuyButton = props => {
  const s = useStyles();
  const store = CatalogDetailsPage.useContainer();
  const isResellAsset = store.isResellable;
  const isLimitedItem = store.details.itemRestrictions.includes('Limited') ||
    store.details.itemRestrictions.includes('LimitedUnique');
  const productInfo = store.getPurchaseDetails();

  const showBuyButton = (() => {
    if (isResellAsset) return true;
    if (store.details.priceTickets && store.details.price === null) return false;
    return true;
  })();
  const showBuyTicketsButton = typeof store.details.priceTickets !== 'undefined' &&
    store.details.priceTickets !== null &&
    !isResellAsset;

  if (isResellAsset && (!store.allResellers || store.allResellers.length === 0)) {
    return null;
  }

  return <div className={s.wrapper}>
    <div className={s.purchaseRow}>
      <span className={s.priceLabel}>{isLimitedItem ? 'Best Price' : 'Price'}</span>
      <div className={s.priceBlock}>
        {isResellAsset
          ? <BestPrice />
          : showBuyButton && store.details.isForSale && store.details.price !== null
            ? <div className={s.priceLine}>
              <span className={s.robuxIcon} aria-hidden='true' />
              {Number(store.details.price).toLocaleString()}
            </div>
            : null
        }
        {!isResellAsset && showBuyTicketsButton &&
          <div className={s.ticketLine}>
            <Tickets>{Number(store.details.priceTickets).toLocaleString()}</Tickets>
          </div>
        }
        {isResellAsset && productInfo && <span className={s.resellersLink}>See more Resellers</span>}
      </div>
      <div className={s.actions}>
        {showBuyButton && <BuyAction currency={1} />}
        {showBuyTicketsButton && <BuyAction currency={2} />}
      </div>
    </div>
  </div>;
}

export default BuyButton;
