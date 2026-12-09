import { useState } from "react";
import { createUseStyles } from "react-jss";
import getFlag from "../../../lib/getFlag";
import { launchGame } from "../../../services/games";
import AuthenticationStore from "../../../stores/authentication";
import useButtonStyles from "../../../styles/buttonStyles";
import ActionButton from "../../actionButton";

const useStyles = createUseStyles({
  buttonWrapper: {
    width: '100%',
    maxWidth: 'none',
    '& > div': {
      width: '100%',
    },
    '& button': {
      boxSizing: 'border-box',
      width: '100% !important',
      height: '54px !important',
      padding: '0 !important',
      border: '0 !important',
      borderRadius: '3px !important',
      background: '#02b757 !important',
      color: '#fff !important',
      fontSize: '22px !important',
      fontWeight: '400 !important',
      lineHeight: '54px !important',
      boxShadow: 'none !important',
      '&:hover:not(:disabled)': {
        background: '#009e4a !important',
      },
    },
  },
  button: {
    width: '100% !important',
  },
})

/**
 * Play button
 * @param {{placeId: number}} props 
 * @returns 
 */
const PlayButton = props => {
  const [error, setError] = useState(null);
  const auth = AuthenticationStore.useContainer();
  const s = useStyles();
  const buttonStyles = useButtonStyles();
  const onClick = e => {
    if (getFlag('launchUsingEsURI', false)) {
      e && e.preventDefault && e.preventDefault();
      if (!auth.isAuthenticated) {
        window.location.href = '/Login';
        return
      }
      launchGame({
        placeId: props.placeId,
      }).catch(e => {
        // todo: modal
        setError(e.message);
      });
    }else if (getFlag('launchUsingEsWeb', false)) {
      window.location.href = '/RobloxApp/Play?placeId=' + props.placeId;
    }else{
      // TODO: Roblox URI handling here (is this even possible?)
      alert('Support for joining SAKURA games. on your browser is not implemented. You will have to download the SAKURA Launcher to play this game.');
      window.location.href = '' + props.placeId + '/--';
    }
  }

  return <div className={s.buttonWrapper}>
    {error && <p className='text-danger mb-1 mt-1'>{error}</p>}
    <ActionButton label='Play' className={s.button + ' ' + buttonStyles.buyButton} onClick={onClick}></ActionButton>
  </div>
}

export default PlayButton;