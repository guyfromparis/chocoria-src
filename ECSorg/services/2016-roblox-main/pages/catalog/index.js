import React, { useEffect, useState } from "react";
import { createUseStyles } from "react-jss";
import CatalogPageResults from "../../components/catalogPageResults";
import AuthenticationStore from "../../stores/authentication";
import CatalogPageStore from "../../stores/catalogPage";
import NavigationStore from "../../stores/navigation";
import CatalogFilters from "../../components/catalogFilters";

const selections = [
  { id: "all-items", name: "View All Items", category: "All", subCategory: "", title: "All Items" },
  { id: "featured-all", name: "All Featured Items", category: "Featured", subCategory: "", title: "Featured Items on SAKURA" },
  { id: "featured-accessories", name: "Featured Accessories", category: "Featured", subCategory: "Accessories", title: "Featured Accessories on SAKURA" },
  { id: "featured-animations", name: "Featured Animations", category: "Featured", subCategory: "Animation", title: "Featured Animations on SAKURA" },
  { id: "featured-faces", name: "Featured Faces", category: "Featured", subCategory: "Faces", title: "Featured Faces on SAKURA" },
  { id: "featured-gear", name: "Featured Gear", category: "Featured", subCategory: "Gear", title: "Featured Gear on SAKURA" },
  { id: "featured-packages", name: "Featured Packages", category: "Featured", subCategory: "Packages", title: "Featured Packages on SAKURA" },
  { id: "collectibles", name: "Collectibles", category: "Collectibles", subCategory: "", title: "Collectibles" },
  { id: "all-collectibles", name: "All Collectibles", category: "Collectibles", subCategory: "", title: "All Collectibles" },
  { id: "collectible-accessories", name: "Collectible Accessories", category: "Collectibles", subCategory: "Accessories", title: "Collectible Accessories" },
  { id: "collectible-faces", name: "Collectible Faces", category: "Collectibles", subCategory: "Faces", title: "Collectible Faces" },
  { id: "collectible-gear", name: "Collectible Gear", category: "Collectibles", subCategory: "Gear", title: "Collectible Gear" },
  { id: "clothing", name: "Clothing", category: "Clothing", subCategory: "Clothing", title: "Clothing" },
  { id: "all-clothing", name: "All Clothing", category: "Clothing", subCategory: "Clothing", title: "All Clothing" },
  { id: "shirts", name: "Shirts", category: "All", subCategory: "Shirts", title: "Shirts" },
  { id: "tshirts", name: "T-Shirts", category: "All", subCategory: "Tshirts", title: "T-Shirts" },
  { id: "pants", name: "Pants", category: "All", subCategory: "Pants", title: "Pants" },
  { id: "clothing-packages", name: "Packages", category: "All", subCategory: "Packages", title: "Packages" },
  { id: "body-parts", name: "Body Parts", category: "BodyParts", subCategory: "All", title: "Body Parts" },
  { id: "all-body-parts", name: "All Body Parts", category: "BodyParts", subCategory: "All", title: "All Body Parts" },
  { id: "heads", name: "Heads", category: "BodyParts", subCategory: "Heads", title: "Heads" },
  { id: "body-faces", name: "Faces", category: "BodyParts", subCategory: "Faces", title: "Faces" },
  { id: "body-packages", name: "Packages", category: "BodyParts", subCategory: "Packages", title: "Body Part Packages" },
  { id: "gear", name: "Gear", category: "Gear", subCategory: "", title: "Gear" },
  { id: "all-gear", name: "All Gear", category: "Gear", subCategory: "", title: "All Gear" },
  { id: "accessories", name: "Accessories", category: "All", subCategory: "Accessories", title: "Accessories" },
  { id: "faces", name: "Faces", category: "All", subCategory: "Faces", title: "Faces" },
  { id: "packages", name: "Packages", category: "All", subCategory: "Packages", title: "Packages" },
  { id: "all-accessories", name: "All Accessories", category: "All", subCategory: "Accessories", title: "All Accessories" },
  { id: "hats", name: "Hats", category: "All", subCategory: "Hats", title: "Hats" },
  { id: "hair-accessories", name: "Hair", category: "All", subCategory: "HairAccessories", title: "Hair Accessories" },
  { id: "face-accessories", name: "Face", category: "All", subCategory: "FaceAccessories", title: "Face Accessories" },
  { id: "neck-accessories", name: "Neck", category: "All", subCategory: "NeckAccessories", title: "Neck Accessories" },
  { id: "avatar-animations", name: "Avatar Animations", category: "All", subCategory: "Animation", title: "Avatar Animations" },
  { id: "all-animations", name: "All Animations", category: "All", subCategory: "Animation", title: "All Animations" },
  { id: "climb-animations", name: "Climb Animations", category: "All", subCategory: "ClimbAnimation", title: "Climb Animations" },
  { id: "fall-animations", name: "Fall Animations", category: "All", subCategory: "FallAnimation", title: "Fall Animations" },
  { id: "idle-animations", name: "Idle Animations", category: "All", subCategory: "IdleAnimation", title: "Idle Animations" },
  { id: "jump-animations", name: "Jump Animations", category: "All", subCategory: "JumpAnimation", title: "Jump Animations" },
  { id: "run-animations", name: "Run Animations", category: "All", subCategory: "RunAnimation", title: "Run Animations" },
  { id: "swim-animations", name: "Swim Animations", category: "All", subCategory: "SwimAnimation", title: "Swim Animations" },
  { id: "walk-animations", name: "Walk Animations", category: "All", subCategory: "WalkAnimation", title: "Walk Animations" },
  { id: "pose-animations", name: "Pose Animations", category: "All", subCategory: "PoseAnimation", title: "Pose Animations" },
];

const selectionById = Object.fromEntries(selections.map(selection => [selection.id, selection]));
const dropdownSelections = [
  { label: "Featured", selectionId: "featured-all" },
  { label: "All Categories", selectionId: "all-items" },
  { label: "Accessories", selectionId: "accessories" },
  { label: "Animations", selectionId: "avatar-animations" },
  { label: "Faces", selectionId: "faces" },
  { label: "Gear", selectionId: "gear" },
  { label: "Packages", selectionId: "packages" },
  { label: "Collectibles", selectionId: "collectibles" },
  { label: "Clothing", selectionId: "clothing" },
  { label: "Body Parts", selectionId: "body-parts" },
];

const getDropdownSelectionId = selection => {
  if (selection.category === "Featured") return "featured-all";
  if (selection.category === "Collectibles") return "collectibles";
  if (selection.category === "Clothing" || selection.subCategory === "Clothing") return "clothing";
  if (selection.category === "BodyParts") return "body-parts";
  if (selection.category === "Gear") return "gear";
  if (selection.subCategory === "Accessories" || selection.subCategory === "Hats" || selection.subCategory.endsWith("Accessories")) return "accessories";
  if (selection.subCategory.includes("Animation")) return "avatar-animations";
  if (selection.subCategory === "Faces") return "faces";
  if (selection.subCategory === "Packages") return "packages";
  return "all-items";
};

const sidebarGroups = [
  {
    id: "collectibles",
    selection: selectionById.collectibles,
    children: [
      selectionById["all-collectibles"],
      selectionById["collectible-accessories"],
      selectionById["collectible-faces"],
      selectionById["collectible-gear"],
    ],
  },
  {
    id: "clothing",
    selection: selectionById.clothing,
    children: [
      selectionById["all-clothing"],
      selectionById.shirts,
      selectionById.tshirts,
      selectionById.pants,
      selectionById["clothing-packages"],
    ],
  },
  {
    id: "body-parts",
    selection: selectionById["body-parts"],
    children: [
      selectionById["all-body-parts"],
      selectionById.heads,
      selectionById["body-faces"],
      selectionById["body-packages"],
    ],
  },
  {
    id: "gear",
    selection: selectionById.gear,
    children: [selectionById["all-gear"]],
  },
  {
    id: "accessories",
    selection: selectionById.accessories,
    children: [
      selectionById["all-accessories"],
      selectionById.hats,
      selectionById["hair-accessories"],
      selectionById["face-accessories"],
      selectionById["neck-accessories"],
    ],
  },
  {
    id: "avatar-animations",
    selection: selectionById["avatar-animations"],
    children: [
      selectionById["all-animations"],
      selectionById["climb-animations"],
      selectionById["fall-animations"],
      selectionById["idle-animations"],
      selectionById["jump-animations"],
      selectionById["run-animations"],
      selectionById["swim-animations"],
      selectionById["walk-animations"],
      selectionById["pose-animations"],
    ],
  },
];

const useStyles = createUseStyles({
  page: {
    boxSizing: 'border-box',
    maxWidth: '1120px',
    width: '100%',
    minHeight: 'calc(100vh - 40px)',
    margin: '0 auto 48px',
    padding: '60px 24px 32px',
    backgroundColor: '#e3e3e3',
    color: '#242424',
    '@media (max-width: 760px)': {
      paddingTop: '48px',
      paddingRight: '16px',
      paddingLeft: '16px',
    },
  },
  withSidebar: {
    maxWidth: '1323px',
    paddingLeft: '203px',
  },
  desktopSidebar: {
    '@media (min-width: 1301px)': {
      maxWidth: '1323px',
      paddingLeft: '203px',
    },
  },
  header: {
    display: 'flex',
    minHeight: '36px',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '20px',
    marginBottom: '16px',
    '@media (max-width: 760px)': {
      alignItems: 'stretch',
      flexDirection: 'column',
    },
  },
  title: {
    margin: 0,
    color: '#252525',
    fontSize: '30px',
    fontWeight: 300,
    lineHeight: 1,
  },
  searchForm: {
    display: 'flex',
    width: '426px',
    height: '36px',
    flex: '0 1 426px',
    border: 0,
    gap: 0,
    backgroundColor: '#fff',
    '@media (max-width: 760px)': {
      width: '100%',
      flexBasis: '40px',
    },
  },
  searchInput: {
    boxSizing: 'border-box',
    width: '260px',
    height: '36px',
    minWidth: 0,
    flex: '0 1 260px',
    padding: '0 12px',
    border: '1px solid #b8b8b8',
    outline: 0,
    background: '#fff',
    color: '#393b3d',
    fontSize: '14px',
  },
  categorySelect: {
    boxSizing: 'border-box',
    width: '130px',
    height: '36px',
    minWidth: 0,
    flex: '0 1 130px',
    padding: '0 8px',
    border: '1px solid #b8b8b8',
    borderLeft: 0,
    borderRadius: 0,
    appearance: 'none',
    backgroundColor: '#fff',
    color: '#555',
    fontSize: '14px',
  },
  searchButton: {
    position: 'relative',
    width: '36px',
    height: '36px',
    flex: '0 0 36px',
    border: '1px solid #b8b8b8',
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
    gridTemplateColumns: '185px minmax(0, 1fr)',
    columnGap: '20px',
    alignItems: 'start',
    '@media (max-width: 900px)': {
      gridTemplateColumns: '165px minmax(0, 1fr)',
      columnGap: '16px',
    },
    '@media (max-width: 760px)': {
      gridTemplateColumns: 'minmax(0, 1fr)',
      rowGap: '12px',
    },
  },
  sidebar: {
    minWidth: 0,
    minHeight: '400px',
    paddingRight: '16px',
    borderRight: '1px solid #d8d8d8',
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
    fontSize: '20px',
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
  categoryButton: {
    display: 'block',
    width: '100%',
    minHeight: '26px',
    padding: 0,
    border: 0,
    background: 'transparent',
    color: 'inherit',
    font: 'inherit',
    textAlign: 'left',
    cursor: 'pointer',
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
  categorySelected: {
    color: '#00a2ff',
  },
  categoryChildren: {
    margin: 0,
    padding: '0 0 0 12px',
    listStyle: 'none',
  },
  sidebarDivider: {
    height: '1px',
    marginTop: '16px',
    background: '#c5c5c5',
  },
});

const CatalogSearch = ({ s, selectedId, onSelect }) => {
  const store = CatalogPageStore.useContainer();
  const [query, setQuery] = useState(store.query);

  useEffect(() => {
    setQuery(store.query);
  }, [store.query]);

  const submitSearch = event => {
    event.preventDefault();
    if (!store.locked) {
      store.setQuery(query);
    }
  };

  return <form className={s.searchForm} role='search' onSubmit={submitSearch}>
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
      value={getDropdownSelectionId(selectionById[selectedId])}
      onChange={event => onSelect(selectionById[event.target.value])}
    >
      {dropdownSelections.map(selection =>
        <option key={selection.selectionId} value={selection.selectionId}>{selection.label}</option>
      )}
    </select>
    <button className={s.searchButton} type='submit' aria-label='Search' disabled={store.locked}/>
  </form>;
};

const CatalogCategorySidebar = ({ s, selectedId, onSelect }) => {
  const [expandedCategories, setExpandedCategories] = useState({ "avatar-animations": false });
  const featuredSelection = selectionById["featured-all"];

  const renderChild = selection => <li key={selection.id} className={s.categoryItem}>
    <button
      type='button'
      className={`${s.categoryButton} ${selectedId === selection.id ? s.categorySelected : ''}`}
      onClick={() => onSelect(selection)}
    >
      {selection.name}
    </button>
  </li>;

  return <nav aria-label='Catalog categories'>
    <h2 className={s.sidebarTitle}>Category</h2>
    <ul className={s.categoryList}>
      {renderChild(selectionById["all-items"])}
      <li className={s.categoryItem}>
        <button
          type='button'
          className={s.categoryButton}
          onClick={() => onSelect(featuredSelection)}
        >
          <strong>Featured</strong>
        </button>
        <ul className={s.categoryChildren}>
          {[
            featuredSelection,
            selectionById["featured-accessories"],
            selectionById["featured-animations"],
            selectionById["featured-faces"],
            selectionById["featured-gear"],
            selectionById["featured-packages"],
          ].map(renderChild)}
        </ul>
      </li>
      {sidebarGroups.map(group => {
        const isExpanded = Boolean(expandedCategories[group.id]);
        return <li key={group.id} className={s.categoryItem}>
          <button
            type='button'
            className={`${s.categoryRow} ${selectedId === group.selection.id ? s.categorySelected : ''}`}
            aria-expanded={isExpanded}
            onClick={() => {
              onSelect(group.selection);
              setExpandedCategories(current => ({
                ...current,
                [group.id]: !current[group.id],
              }));
            }}
          >
            <span>{group.selection.name}</span>
            <span aria-hidden='true'>{isExpanded ? '-' : '+'}</span>
          </button>
          {isExpanded && <ul className={s.categoryChildren}>{group.children.map(renderChild)}</ul>}
        </li>;
      })}
    </ul>
    <div className={s.sidebarDivider}/>
  </nav>;
};

const CatalogPageContent = () => {
  const s = useStyles();
  const store = CatalogPageStore.useContainer();
  const authStore = AuthenticationStore.useContainer();
  const navigationStore = NavigationStore.useContainer();
  const [selectedId, setSelectedId] = useState("featured-all");
  const [browseMode, setBrowseMode] = useState(false);

  const selectCategory = selection => {
    if (!selection) {
      return;
    }
    setSelectedId(selection.id);
    setBrowseMode(true);
    store.setCategory(selection.category);
    store.setSubCategory(selection.subCategory);
  };

  const pageClass = [
    s.page,
    authStore.isAuthenticated ? s.desktopSidebar : '',
    authStore.isAuthenticated && navigationStore.isSidebarOpen ? s.withSidebar : '',
  ].filter(Boolean).join(' ');

  return <main className={pageClass}>
    <header className={s.header}>
      <h1 className={s.title}>Catalog</h1>
      <CatalogSearch s={s} selectedId={selectedId} onSelect={selectCategory}/>
    </header>
    <div className={s.layout}>
      <aside className={s.sidebar}>
        <CatalogCategorySidebar s={s} selectedId={selectedId} onSelect={selectCategory}/>
        {browseMode && <CatalogFilters/>}
      </aside>
      <CatalogPageResults
        selection={selectionById[selectedId]}
        browseMode={browseMode}
        onBrowse={() => setBrowseMode(true)}
      />
    </div>
  </main>;
};

const CatalogPage = () => <CatalogPageStore.Provider>
  <CatalogPageContent/>
</CatalogPageStore.Provider>;

CatalogPage.getInitialProps = () => ({
  title: 'Catalog - Sakura',
});

export default CatalogPage;
