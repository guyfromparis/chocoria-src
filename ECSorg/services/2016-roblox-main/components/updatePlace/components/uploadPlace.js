import updatePlaceStore from "../stores/updatePlaceStore";
import {useRef, useState} from "react";
import ActionButton from "../../actionButton";
import useButtonStyles from "../../../styles/buttonStyles";
import {uploadAssetVersion} from "../../../services/develop";

const UploadPlace = props => {
  const store = updatePlaceStore.useContainer();
  const fileRef = useRef(null);
  const s = useButtonStyles();
  const [feedback, setFeedback] = useState(null);
  const [uploading, setUploading] = useState(false);

  const uploadPlace = () => {
    const file = fileRef.current.files[0];
    if (!file) {
      setFeedback('Choose an RBXL file first.');
      return;
    }

    setUploading(true);
    setFeedback('Uploading and converting place...');
    uploadAssetVersion({
      assetId: store.placeId,
      file,
    }).then(() => {
      window.location.reload();
    }).catch(e => {
      setFeedback(e.response?.data?.errors?.[0]?.message || e.message);
      setUploading(false);
    })
  }

  return <div className='row mt-4'>
    <div className='col-12'>
      <h2 className='fw-bolder mb-4'>Upload Place</h2>
      {feedback ? <p className={uploading ? 'mb-0' : 'mb-0 text-danger'}>{feedback}</p> : null}
    </div>
    <div className='col-6'>
      <p className='mb-0 fw-bold mt-2'>RBXL File:</p>
      <input ref={fileRef} type='file' accept='.rbxl,.rbxlx' />
      <div className='mt-4'>
        <div className='d-inline-block'>
          <ActionButton disabled={store.locked || uploading} className={s.normal + ' ' + s.continueButton} label={uploading ? 'Converting...' : 'Upload'} onClick={uploadPlace} />
        </div>
      </div>
    </div>
  </div>
}

export default UploadPlace;