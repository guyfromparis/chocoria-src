import React, { useEffect, useRef, useState } from "react";
import { createUniverseCreatorAsset, getUniverseCreatorAssets, setAssetPrice } from "../../../../services/develop";
import { multiGetPlaceDetails } from "../../../../services/games";

const GameAssets = props => {
  const [universeId, setUniverseId] = useState(null);
  const [assets, setAssets] = useState(null);
  const [prices, setPrices] = useState({});
  const [feedback, setFeedback] = useState(null);
  const [locked, setLocked] = useState(false);
  const fileRef = useRef(null);
  const isPass = props.assetType === 34;
  const title = isPass ? 'Passes' : 'Badges';

  const loadAssets = id => getUniverseCreatorAssets({
    universeId: id,
    assetType: props.assetType,
  }).then(data => {
    setAssets(data);
    setPrices(Object.fromEntries(data.map(asset => [asset.assetId, asset.price ?? ''])));
  });

  useEffect(() => {
    setUniverseId(null);
    setAssets(null);
    setFeedback(null);
    if (!props.selectedPlaceId) return;

    multiGetPlaceDetails({placeIds: [props.selectedPlaceId]}).then(places => {
      if (!places.length) {
        setFeedback('That place could not be found.');
        return;
      }
      setUniverseId(places[0].universeId);
    }).catch(error => setFeedback(error.message));
  }, [props.selectedPlaceId]);

  useEffect(() => {
    if (universeId === null) return;
    loadAssets(universeId).catch(error => setFeedback(error.message));
  }, [universeId, props.assetType]);

  const createAsset = event => {
    event.preventDefault();
    if (locked) return;
    const form = event.currentTarget;
    const name = form.elements.namedItem('name').value;
    const description = form.elements.namedItem('description').value;
    const file = fileRef.current.files[0];
    if (!name.trim()) return setFeedback(`Enter a ${isPass ? 'pass' : 'badge'} name.`);
    if (!file) return setFeedback('Choose a PNG or JPEG icon.');

    const price = isPass ? form.elements.namedItem('priceInRobux').value : '';
    if (isPass && price && (Number(price) < 2 || Number(price) > 1000000)) {
      return setFeedback('Pass prices must be between 2 and 1,000,000 Robux.');
    }

    setLocked(true);
    setFeedback(null);
    createUniverseCreatorAsset({
      universeId,
      assetType: props.assetType,
      name: name.trim(),
      description,
      file,
      priceInRobux: price,
    }).then(() => {
      form.reset();
      return loadAssets(universeId);
    }).catch(error => {
      setFeedback(error.response?.data?.errors?.[0]?.message || error.message);
    }).finally(() => setLocked(false));
  };

  const savePrice = assetId => {
    const price = prices[assetId];
    if (price !== '' && (Number(price) < 2 || Number(price) > 1000000)) {
      setFeedback('Pass prices must be between 2 and 1,000,000 Robux.');
      return;
    }
    setLocked(true);
    setFeedback(null);
    setAssetPrice({
      assetId,
      priceInRobux: price === '' ? null : Number(price),
      priceInTickets: null,
    }).then(() => loadAssets(universeId)).catch(error => {
      setFeedback(error.response?.data?.errors?.[0]?.message || error.message);
    }).finally(() => setLocked(false));
  };

  if (!props.selectedPlaceId) {
    return <p>Open the game&apos;s menu in the Games tab and choose Create {isPass ? 'Pass' : 'Badge'}.</p>;
  }

  return <div>
    <h2>{title} for this game</h2>
    {feedback && <p className='text-danger'>{feedback}</p>}
    {universeId === null && !feedback && <p>Loading game...</p>}
    {universeId !== null && <form onSubmit={createAsset}>
      <div className='mb-2'>
        <label className='d-block' htmlFor='game-asset-name'>Name</label>
        <input id='game-asset-name' name='name' type='text' maxLength='50' required />
      </div>
      <div className='mb-2'>
        <label className='d-block' htmlFor='game-asset-description'>Description</label>
        <textarea id='game-asset-description' name='description' maxLength='1000' />
      </div>
      {isPass && <div className='mb-2'>
        <label className='d-block' htmlFor='game-asset-price'>Price in Robux (optional)</label>
        <input id='game-asset-price' name='priceInRobux' type='number' min='2' max='1000000' />
      </div>}
      <div className='mb-3'>
        <label className='d-block' htmlFor='game-asset-icon'>Icon (PNG or JPEG, max 10 MB)</label>
        <input ref={fileRef} id='game-asset-icon' type='file' accept='image/png,image/jpeg' required />
      </div>
      <button className='btn btn-primary' type='submit' disabled={locked}>
        Create {isPass ? 'Pass' : 'Badge'}
      </button>
    </form>}
    {assets && <div className='mt-4'>
      <h3>Created {title}</h3>
      {assets.length === 0 && <p>No {title.toLowerCase()} have been created for this game.</p>}
      {assets.map(asset => <div className='row align-items-center border-bottom py-2' key={asset.assetId}>
        <div className='col-auto'>
          <img
            src={`/thumbs/asset.ashx?assetId=${asset.assetId}`}
            alt=''
            width='70'
            height='70'
          />
        </div>
        <div className='col'>
          <a href={`/catalog/${asset.assetId}`}>{asset.name}</a>
          <p className='mb-0'>{asset.moderationStatus === 1 ? 'Approved' : 'Pending moderation'}</p>
        </div>
        {isPass && <div className='col-auto'>
          <input
            aria-label={`Price for ${asset.name}`}
            type='number'
            min='2'
            max='1000000'
            value={prices[asset.assetId] ?? ''}
            onChange={event => setPrices({
              ...prices,
              [asset.assetId]: event.target.value,
            })}
          />
          <button className='btn btn-secondary ms-2' type='button' disabled={locked} onClick={() => savePrice(asset.assetId)}>
            Save price
          </button>
        </div>}
      </div>)}
    </div>}
  </div>;
};

export default GameAssets;
