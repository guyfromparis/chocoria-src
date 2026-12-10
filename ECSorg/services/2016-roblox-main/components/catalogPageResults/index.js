import React from "react";
import { createUseStyles } from "react-jss";
import CatalogPageStore from "../../stores/catalogPage";
import CatalogPageCard from "../catalogPageCard";
import CatalogPagination from "../catalogPagination";
import OldSelect from "../oldSelect";

const useResultStyles = createUseStyles({
  results: {
    minWidth: 0,
  },
  pageTitle: {
    fontSize: '28px',
    fontWeight: 500,
  },
  pageTitleAlt: {
    fontSize: '14px',
    fontWeight: 700,
    opacity: 1,
    letterSpacing: -0.2,
  },
  subtitleText: {
    fontSize: '12px',
    fontWeight: 500,
  },
  selectWrapper: {
    width: '200px',
    display: 'inline-block',
  },
  sortWrapper: {
    float: 'right',
  },
  sortByLabel: {
    paddingRight: '4px',
    fontWeight: 600,
    color: '#343434',
  },
  sortByLabelWrapper: {
    display: 'inline-block',
  },
});

const getDisplayNameForCombination = (category, subCategory) => {
  let suffix = '';
  let prefix = '';
  if (subCategory) {
    switch (subCategory.toLowerCase()) {
      case 'all':
        if (!category) return 'All';
        suffix = 'all';
        break;
      case 'clothing':
        return 'All Clothing';
      case 'teeshirt':
      case 'teeshirts':
      case 'tshirt':
        suffix = 'T-Shirts';
        break;
      case 'pants':
        suffix = 'Pants';
        break;
      case 'shirts':
      case 'shirt':
        suffix = 'Shirts';
        break;
      case 'hats':
      case 'accessories':
        suffix = 'Hats';
        break;
      case 'packages':
        suffix = 'Packages';
        break;
      case 'face':
      case 'faces':
        suffix = 'Faces';
        break;
      case 'gear':
      case 'gears':
        suffix = 'Gears';
        break;
    }
  }
  if (category && category.toLowerCase() === 'collectibles') {
    if (!subCategory) return 'Collectibles';
    prefix = 'Collectible';
  }
  return `${prefix} ${suffix}`.trim();
};

const ResultsContainer = ({ items, showTopFour }) => <>
  {items.map((item, index) =>
    <CatalogPageCard
      key={item.id}
      {...item}
      mode={showTopFour && index < 4 ? 'large' : undefined}
    />
  )}
</>;

const CatalogPageResults = () => {
  const s = useResultStyles();
  const store = CatalogPageStore.useContainer();
  const items = store.results && Array.isArray(store.results.data) ? store.results.data : [];
  const showTopFour = store.category === 'Featured';
  const title = showTopFour
    ? 'Featured Items on Chocoria'
    : getDisplayNameForCombination(store.category, store.subCategory).toUpperCase();
  const currentOffset = Math.trunc(store.page / store.limit + 1) || 0;
  const visibleLimit = Math.min(store.limit, items.length);
  const hasMore = store.nextCursor !== null;

  return <section className={s.results} aria-label='Catalog results'>
    <div className='row' style={store.locked ? { opacity: '0.25' } : undefined}>
      <div className='col-6'>
        {showTopFour
          ? <h1 className={s.pageTitle}>{title}</h1>
          : <>
            <h1 className={s.pageTitleAlt}>{title}</h1>
            <p className={s.subtitleText}>
              Showing {items.length === 0 ? '0' : currentOffset.toLocaleString()}
              {hasMore ? ` - ${visibleLimit.toLocaleString()}` : ''} of
              {' '}{typeof store.total === 'number' ? store.total.toLocaleString() : 'many'} results
            </p>
          </>
        }
      </div>
      <div className='col-6'>
        <div className={s.sortWrapper}>
          <div className={s.sortByLabelWrapper}><span className={s.sortByLabel}>Sort By: </span></div>
          <div className={s.selectWrapper}>
            <OldSelect
              onChange={value => store.setSort(parseInt(value, 10))}
              disabled={store.locked}
              options={[
                { key: '0', value: 'Relevance' },
                { key: '100', value: 'Most Favorited' },
                { key: '101', value: 'Best Selling' },
                { key: '3', value: 'Recently updated' },
                { key: '4', value: 'Price (Low to High)' },
                { key: '5', value: 'Price (High to Low)' },
              ]}
            />
          </div>
        </div>
      </div>
      <div className='col-12'>
        {store.error && <p className='text-danger' role='alert'>Unable to load catalog items: {store.error}</p>}
        {store.results && !store.error && items.length === 0 && !store.locked && <p role='status'>No catalog items found.</p>}
        <div className='row' aria-busy={store.locked}>
          <ResultsContainer items={items} showTopFour={showTopFour}/>
        </div>
        <CatalogPagination/>
      </div>
    </div>
  </section>;
};

export default CatalogPageResults;
