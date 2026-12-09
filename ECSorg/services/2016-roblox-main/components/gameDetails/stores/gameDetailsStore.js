import { useEffect, useState } from "react";
import { createContainer } from "unstated-next";
import { getGameMedia, multiGetPlaceDetails, multiGetUniverseDetails } from "../../../services/games";

const GameDetailsStore = createContainer(() => {
  const [details, setDetails] = useState(null);
  const [media, setMedia] = useState(null);
  const [placeDetails, setPlaceDetails] = useState(null);
  const [universeDetails, setUniverseDetails] = useState(null);
  const [servers, setServers] = useState(null);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    let active = true;
    setMedia(null);
    setPlaceDetails(null);
    setUniverseDetails(null);
    setLoadError(null);

    if (!details) return undefined;

    multiGetPlaceDetails({
      placeIds: [details.id],
    }).then(places => {
      if (!places || !places[0]) {
        throw new Error('Place details were not returned.');
      }
      if (active) setPlaceDetails(places[0]);
    }).catch(error => {
      console.error('[error] could not load game place details', error);
      if (active) setLoadError('Game details could not be loaded.');
    });

    return () => {
      active = false;
    };
  }, [details]);

  useEffect(() => {
    let active = true;
    if (!placeDetails) return undefined;

    multiGetUniverseDetails({
      universeIds: [placeDetails.universeId],
    }).then(async universes => {
      if (!universes || !universes[0]) {
        throw new Error('Game universe details were not returned.');
      }
      const universe = universes[0];
      const media = await getGameMedia({ universeId: universe.id });
      if (!active) return;
      setUniverseDetails(universe);
      setMedia(media);
    }).catch(error => {
      console.error('[error] could not load game universe details', error);
      if (active) setLoadError('Game information could not be loaded.');
    });

    return () => {
      active = false;
    };
  }, [placeDetails]);

  return {
    details,
    setDetails,

    servers,
    setServers,

    placeDetails,

    universeDetails,

    media,
    setMedia,

    loadError,
  }
});

export default GameDetailsStore;