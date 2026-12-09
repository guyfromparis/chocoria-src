import React from "react";
import { createUseStyles } from "react-jss";
import CatalogPageStore from "../../stores/catalogPage";
import CatalogPageCard from "../catalogPageCard";
import CatalogPagination from "../catalogPagination";

const useStyles = createUseStyles({
  results: {
    minWidth: 0,
  },
  header: {
    display: 'flex',
    minHeight: '36px',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: '10px',
    marginBottom: '8px',
  },
  headingBlock: {
    minWidth: 0,
  },
  title: {
    overflow: 'hidden',
    margin: 0,
    color: props => props.browseMode ? '#00a2ff' : '#555',
    fontSize: props => props.browseMode ? '14px' : '20px',
    fontWeight: 300,
    lineHeight: 1.2,
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  resultCount: {
    margin: '3px 0 0',
    color: '#999',
    fontSize: '12px',
  },
  buyRobux: {
    flex: '0 0 auto',
    minHeight: '30px',
    padding: '6px 12px',
    border: '1px solid #02b757',
    borderRadius: '3px',
    background: '#02b757',
    color: '#fff',
    fontSize: '12px',
    lineHeight: 1.2,
    textDecoration: 'none',
    '&:hover': {
      color: '#fff',
      textDecoration: 'none',
    },
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: props => `repeat(${props.browseMode ? 6 : 5}, minmax(0, 1fr))`,
    gap: '12px',
    '@media (max-width: 1000px)': {
      gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
    },
    '@media (max-width: 760px)': {
      gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    },
    '@media (max-width: 480px)': {
      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    },
  },
  emptyState: {
    padding: '30px 0',
    color: '#666',
    textAlign: 'center',
  },
  status: {
    padding: '20px 0',
    color: '#555',
  },
  alert: {
    padding: '12px 0',
    color: '#a12622',
  },
  pagination: {
    marginTop: '18px',
  },
  viewAll: {
    width: '100%',
    height: '36px',
    marginTop: '16px',
    border: '1px solid #b8b8b8',
    background: '#fff',
    color: '#393b3d',
    fontSize: '14px',
    cursor: 'pointer',
  },
  sort: {
    boxSizing: 'border-box',
    width: '180px',
    height: '36px',
    border: '1px solid #b8b8b8',
    background: '#fff',
    color: '#393b3d',
    fontSize: '14px',
  },
});

const CatalogPageResults = ({ selection, browseMode, onBrowse }) => {
  const s = useStyles({ browseMode });
  const store = CatalogPageStore.useContainer();
  const items = store.results ? store.results.data : [];
  const visibleItems = browseMode ? items : items.slice(0, 10);
  const firstResult = items.length ? 1 : 0;
  const lastResult = browseMode ? items.length : visibleItems.length;

  return <section className={s.results} aria-label='Catalog results'>
    <header className={s.header}>
      <div className={s.headingBlock}>
        {browseMode
          ? <>
            <h2 className={s.title}>{selection.name}</h2>
            <p className={s.resultCount}>
              {firstResult} - {lastResult} of {store.total === null ? '?' : store.total} results
            </p>
          </>
          : <h2 className={s.title}>{selection.title}</h2>
        }
      </div>
      {browseMode
        ? <select
          className={s.sort}
          aria-label='Sort catalog items'
          value={store.sort}
          onChange={event => store.setSort(Number(event.target.value))}
        >
          <option value={0}>Relevance</option>
          <option value={1}>Price: Low to High</option>
          <option value={2}>Price: High to Low</option>
        </select>
        : <a className={s.buyRobux} href='/robux.html'>Buy Robux</a>
      }
    </header>
    {store.error && <p className={s.alert} role='alert'>Unable to load catalog items: {store.error}</p>}
    {!store.results && store.locked && <p className={s.status} role='status'>Loading catalog items...</p>}
    {!store.error && store.results && items.length === 0 && !store.locked && <p className={s.emptyState} role='status'>No catalog items found.</p>}
    <div className={s.grid} aria-label='Catalog items' aria-busy={store.locked}>
      {visibleItems.map(item => <CatalogPageCard key={item.id} {...item}/>)}
    </div>
    {!browseMode && <button className={s.viewAll} type='button' onClick={onBrowse}>View All Featured Items</button>}
    {browseMode && <div className={s.pagination}><CatalogPagination/></div>}
  </section>;
};

export default CatalogPageResults;
