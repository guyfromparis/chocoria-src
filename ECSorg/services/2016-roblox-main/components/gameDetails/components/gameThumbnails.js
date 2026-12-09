import { useEffect, useState } from "react";
import { createUseStyles } from "react-jss";
import GameDetailsStore from "../stores/gameDetailsStore";
import { multiGetAssetThumbnails, multiGetUniverseIcons } from "../../../services/thumbnails";

const useStyles = createUseStyles({
  frame: {
    position: 'relative',
    width: '100%',
    aspectRatio: '16 / 9',
    overflow: 'hidden',
    background: '#f4f4f4',
  },
  image: {
    display: 'block',
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
});

const GameThumbnails = () => {
  const s = useStyles();
  const store = GameDetailsStore.useContainer();
  const [imageUrl, setImageUrl] = useState(null);

  useEffect(() => {
    let active = true;
    const universe = store.universeDetails;
    if (!universe || !universe.id || !store.media) {
      setImageUrl(null);
      return () => {
        active = false;
      };
    }

    const loadThumbnail = async () => {
      const universeIcons = await multiGetUniverseIcons({
        universeIds: [universe.id],
        size: '768x432',
      });
      const universeIcon = universeIcons.find(icon =>
        String(icon.targetId) === String(universe.id) &&
        typeof icon.imageUrl === 'string' &&
        icon.imageUrl
      );
      if (active && universeIcon) {
        setImageUrl(universeIcon.imageUrl);
        return;
      }

      const approvedImages = store.media.filter(item =>
        (item.assetType === 1 || item.assetType === 'Image') && item.approved
      );
      const imageIds = approvedImages.length
        ? [approvedImages[0].imageId]
        : [universe.rootPlaceId];
      const thumbnails = await multiGetAssetThumbnails({ assetIds: imageIds });
      if (active && thumbnails.length > 0) {
        setImageUrl(thumbnails[0].imageUrl);
      }
    };

    loadThumbnail().catch(error => {
      console.error('[error] could not load game thumbnail', error);
    });

    return () => {
      active = false;
    };
  }, [store.universeDetails, store.media]);

  return <div className={s.frame}>
    {imageUrl && <img className={s.image} src={imageUrl} alt={store.details && store.details.name} />}
  </div>;
}

export default GameThumbnails;
