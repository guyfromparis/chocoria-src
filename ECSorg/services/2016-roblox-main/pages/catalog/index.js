import React, { useEffect, useState } from "react";
import { createUseStyles } from "react-jss";
import AdBanner from "../../components/ad/adBanner";
import CatalogFilters from "../../components/catalogFilters";
import CatalogLegend from "../../components/catalogLegend";
import { navigationItems } from "../../components/catalogPageNavigation";
import CatalogPageResults from "../../components/catalogPageResults";
import CatalogPageStore from "../../stores/catalogPage";

const useStyles = createUseStyles({
  page: {
    backgroundColor: '#fff',
    padding: '14px 16px 32px',
    marginBottom: '24px',
  },
  header: {
    display: 'flex',
    minHeight: '40px',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '16px',
    marginBottom: '10px',
    '@media (max-width: 760px)': {
      alignItems: 'stretch',
      flexDirection: 'column',
    },
  },
  title: {
    margin: 0,
    color: '#252525',
    fontSize: '34px',
    fontWeight: 400,
    lineHeight: 1,
  },
  searchForm: {
    display: 'flex',
    width: 'min(56%, 534px)',
    height: '40px',
    border: '1px solid #bcbcbc',
    borderRadius: '3px',
    backgroundColor: '#fff',
    '@media (max-width: 760px)': {
      width: '100%',
    },
  },
  searchInput: {
    flex: '1 1 auto',
    minWidth: 0,
    padding: '0 12px',
    border: 0,
    outline: 0,
    background: 'transparent',
    color: '#393b3d',
    fontSize: '16px',
  },
  categorySelect: {
    flex: '0 1 34%',
    minWidth: 0,
    padding: '0 8px',
    border: 0,
    borderLeft: '1px solid #c9c9c9',
    borderRadius: 0,
    appearance: 'none',
    backgroundColor: '#fff',
    color: '#555',
    fontSize: '14px',
  },
  searchButton: {
    position: 'relative',
    flex: '0 0 40px',
    border: 0,
    borderLeft: '1px solid #bcbcbc',
    background: '#fff',
    cursor: 'pointer',
    '&::before': {
      position: 'absolute',
      top: '10px',
      left: '10px',
      width: '14px',
      height: '14px',
      border: '2px solid #222',
      borderRadius: '50%',
      content: '""',
    },
    '&::after': {
      position: 'absolute',
      top: '24px',
      left: '24px',
      width: '7px',
      height: '2px',
      transform: 'rotate(45deg)',
      transformOrigin: 'left center',
      background: '#222',
      content: '""',
    },
  },
  layout: {
    display: 'grid',
    gridTemplateColumns: '169px minmax(0, 1fr)',
    columnGap: '11px',
    alignItems: 'start',
    '@media (max-width: 760px)': {
      gridTemplateColumns: 'minmax(0, 1fr)',
      rowGap: '12px',
    },
  },
  sidebar: {
    minWidth: 0,
    minHeight: '400px',
    paddingRight: '12px',
    borderRight: '1px solid #bcbcbc',
    '@media (max-width: 760px)': {
      minHeight: 0,
      paddingRight: 0,
      paddingBottom: '12px',
      borderRight: 0,
      borderBottom: '1px solid #bcbcbc',
    },
  },
  sidebarTitle: {
    margin: '0 0 9px',
    color: '#555',
    fontSize: '24px',
    fontWeight: 300,
    lineHeight: 1.2,
  },
  categoryList: {
    margin: 0,
    padding: 0,
    listStyle: 'none',
  },
  categoryItem: {
    margin: 0,
    color: '#242424',
    fontSize: '14px',
    lineHeight: 1.55,
  },
  categoryRow: {
    display: 'flex',
    width: '100%',
    minHeight: '26px',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 0,
    border: 0,
    background: 'transparent',
    color: 'inherit',
    font: 'inherit',
    fontWeight: 600,
    textAlign: 'left',
    cursor: 'pointer',
  },
  categoryLink: {
    display: 'block',
    width: '100%',
    padding: 0,
    border: 0,
    background: 'transparent',
    color: 'inherit',
    font: 'inherit',
    textAlign: 'left',
    cursor: 'pointer',
  },
  categorySelected: {
    color: '#0084d6',
  },
  categoryChildren: {
    margin: 0,
    padding: '0 0 0 12px',
    listStyle: 'none',
  },
  categorySeparator: {
    height: '1px',
    margin: '8px 0',
    border: 0,
    background: '#c5c5c5',
  },
  results: {
    minWidth: 0,
    padding: '0 12px',
  },
  resultTools: {
    display: 'flex',
    minHeight: '32px',
    justifyContent: 'flex-end',
    marginBottom: '8px',
  },
  buyRobux: {
    display: 'inline-flex',
    minHeight: '27px',
    alignItems: 'center',
    gap: '5px',
    padding: '3px 9px',
    border: '1px solid #02b757',
    borderRadius: '3px',
    background: '#02b757',
    color: '#fff',
    fontSize: '14px',
    lineHeight: 1.2,
    textDecoration: 'none',
    '&:hover': {
      color: '#fff',
      textDecoration: 'none',
    },
    '& img': {
      display: 'block',
      width: '16px',
      height: '16px',
    },
  },
  filters: {
    paddingTop: '12px',
  },
})

const categoryOptions = navigationItems.reduce((options, item) => {
  const entries = item.children ? item.children.children : [item];
  entries.forEach(entry => {
    if (entry.clickData) {
      options.push({
        label: entry.name,
        value: entry.clickData,
      });
    }
  });
  return options;
}, []);

const CatalogSearch = ({ s }) => {
  const store = CatalogPageStore.useContainer();
  const [query, setQuery] = useState(store.query);

  useEffect(() => {
    setQuery(store.query);
  }, [store.query]);

  const currentCategory = `${store.category},${store.subCategory}`;

  return <form className={s.searchForm} role='search' onSubmit={event => {
    event.preventDefault();
    if (!store.locked) {
      store.setQuery(query);
    }
  }}>
    <input
      className={s.searchInput}
      type='search'
      placeholder='Search'
      aria-label='Search catalog'
      value={query}
      onChange={event => setQuery(event.target.value)}
    />
    <select
      className={s.categorySelect}
      aria-label='Catalog category'
      value={currentCategory}
      disabled={store.locked}
      onChange={event => {
        const [category, subCategory] = event.target.value.split(',');
        store.setCategory(category);
        store.setSubCategory(subCategory);
      }}
    >
      <option value=''>Browse categories</option>
      {categoryOptions.map(option =>
        <option key={option.value} value={option.value}>{option.label}</option>
      )}
    </select>
    <button className={s.searchButton} type='submit' aria-label='Search' disabled={store.locked}/>
  </form>
}

const CatalogCategorySidebar = ({ s }) => {
  const store = CatalogPageStore.useContainer();
  const [expandedCategories, setExpandedCategories] = useState({ Featured: true });

  const selectCategory = clickData => {
    const [category, subCategory] = clickData.split(',');
    if (!category) {
      return;
    }
    store.setCategory(category);
    store.setSubCategory(subCategory);
  };

  const renderCategory = item => {
    if (item.name === 'separator') {
      return <li key={item.name}><hr className={s.categorySeparator}/></li>;
    }

    if (!item.children) {
      return <li key={item.name} className={s.categoryItem}>
        <button
          type='button'
          className={`${s.categoryLink} ${`${store.category},${store.subCategory}` === item.clickData ? s.categorySelected : ''}`}
          onClick={() => selectCategory(item.clickData)}
        >
          {item.name}
        </button>
      </li>;
    }

    const isExpanded = Boolean(expandedCategories[item.name]);
    return <li key={item.name} className={s.categoryItem}>
      <button
        type='button'
        className={s.categoryRow}
        aria-expanded={isExpanded}
        onClick={() => setExpandedCategories(current => ({
          ...current,
          [item.name]: !current[item.name],
        }))}
      >
        <span>{item.name}</span>
        <span aria-hidden='true'>{isExpanded ? '-' : '+'}</span>
      </button>
      {isExpanded && <ul className={s.categoryChildren}>
        {item.children.children.map(child =>
          <li key={child.name}>
            <button
              type='button'
              className={`${s.categoryLink} ${`${store.category},${store.subCategory}` === child.clickData ? s.categorySelected : ''}`}
              onClick={() => selectCategory(child.clickData)}
            >
              {child.name}
            </button>
          </li>
        )}
      </ul>}
    </li>;
  };

  return <nav aria-label='Catalog categories'>
    <h2 className={s.sidebarTitle}>Category</h2>
    <ul className={s.categoryList}>{navigationItems.map(renderCategory)}</ul>
  </nav>
}

const CatalogPage = props => {
  const s = useStyles();
  return <CatalogPageStore.Provider>
      <div className='container mt-4'>
        <AdBanner/>
        <main className={s.page}>
          <header className={s.header}>
            <h1 className={s.title}>Catalog</h1>
            <CatalogSearch s={s}/>
          </header>
          <div className={s.layout}>
            <aside className={s.sidebar}>
              <CatalogCategorySidebar s={s}/>
              <div className={s.filters}>
                <CatalogFilters/>
                <CatalogLegend/>
              </div>
            </aside>
            <section className={s.results} aria-label='Catalog results'>
              <div className={s.resultTools}>
                <a className={s.buyRobux} href='/robux.html'>
                  <img src='/assets/robux-icon.png' alt=''/>
                  Buy Robux
                </a>
              </div>
              <CatalogPageResults/>
            </section>
          </div>
        </main>
      </div>
    </CatalogPageStore.Provider>
}

CatalogPage.getInitialProps = () => {
  return {
    title: 'Catalog - Sakura',
  }
}

export default CatalogPage;