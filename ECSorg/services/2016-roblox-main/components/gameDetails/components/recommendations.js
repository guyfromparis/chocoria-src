import { useEffect, useState } from "react";
import { createUseStyles } from "react-jss";
import { getGameList, getGameSorts } from "../../../services/games";
import { multiGetUniverseIcons } from "../../../services/thumbnails";
import SmallGameCard from "../../smallGameCard";

const useStyles = createUseStyles({
  heading: {
    margin: '24px 0 12px',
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
  },
  feedback: {
    margin: 0,
    color: '#666',
  },
});

const Recommendations = ({ universeId }) => {
  const s = useStyles();
  const [games, setGames] = useState(null);
  const [icons, setIcons] = useState({});
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    const loadRecommendations = async () => {
      try {
        const sortData = await getGameSorts({ gameSortsContext: 'HomeSorts' });
        const sort = sortData.sorts && sortData.sorts[0];
        if (!sort) {
          throw new Error('No game recommendations are available.');
        }

        const result = await getGameList({
          sortToken: sort.token,
          limit: 20,
          keyword: '',
        });
        const recommendedGames = (result.games || [])
          .filter(game => !universeId || String(game.universeId) !== String(universeId))
          .slice(0, 5);
        const gameIcons = recommendedGames.length
          ? await multiGetUniverseIcons({
            universeIds: recommendedGames.map(game => game.universeId),
            size: '150x150',
          })
          : [];

        if (!active) return;
        setGames(recommendedGames);
        setIcons(gameIcons.reduce((resultIcons, icon) => {
          resultIcons[icon.targetId] = icon.imageUrl;
          return resultIcons;
        }, {}));
      } catch (loadError) {
        console.error('[error] could not load recommended games', loadError);
        if (active) {
          setError(null);
          setGames([]);
        }
      }
    };

    loadRecommendations();
    return () => {
      active = false;
    };
  }, [universeId]);

  return <section aria-labelledby='recommended-games-heading'>
    <h2 className={s.heading} id='recommended-games-heading'>Recommended Games</h2>
    {games && games.length > 0 &&
      <div className={s.grid}>
        {games.map(game =>
          <SmallGameCard
            key={game.universeId}
            className={s.card}
            placeId={game.placeId}
            creatorId={game.creatorId}
            creatorType={game.creatorType}
            creatorName={game.creatorName}
            iconUrl={icons[game.universeId]}
            likes={game.totalUpVotes}
            dislikes={game.totalDownVotes}
            name={game.name}
            playerCount={game.playerCount}
          />
        )}
      </div>
    }
  </section>;
};

export default Recommendations;
