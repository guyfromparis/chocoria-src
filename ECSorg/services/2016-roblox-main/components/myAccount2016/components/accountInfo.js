import React, { useEffect, useRef, useState } from "react";
import { createUseStyles } from "react-jss";
import getFlag from "../../../lib/getFlag";
import { getDiscordAccount, setDiscordProfileVisibility } from "../../../services/accountSettings";
import { setUserDescription } from "../../../services/accountInformation";
import { alternatePreference, defaultPreference, getLogoPreference, setLogoPreference } from "../../../services/logoPreference";
import { getTheme, setTheme } from "../../../services/theme";
import AuthenticationStore from "../../../stores/authentication";
import useCardStyles from "../../userProfile/styles/card";
import MyAccountStore from "../stores/myAccountStore"
import useFormStyles from "../styles/forms";
import GenderSelection from "./genderSelection";
import Subtitle from "./subtitle";

const useDiscordStyles = createUseStyles({
  identityRow: {
    alignItems: 'center',
    display: 'flex',
    gap: '12px',
  },
  avatar: {
    borderRadius: '50%',
    height: '48px',
    objectFit: 'cover',
    width: '48px',
  },
  discordIcon: {
    height: '18px',
    marginRight: '6px',
    width: '18px',
  },
  identityDetails: {
    flexGrow: 1,
    minWidth: 0,
  },
  accountName: {
    fontSize: '16px',
    fontWeight: 600,
    overflowWrap: 'anywhere',
  },
  connectedLabel: {
    alignItems: 'center',
    color: '#555',
    display: 'inline-flex',
    fontSize: '12px',
  },
});

const useEditButtonStyles = createUseStyles({
  editButton: {
    float: 'right',
    color: '#666',
    cursor: 'pointer',
  },
})

const EditButton = (props) => {
  const s = useEditButtonStyles();
  return <span className={s.editButton} onClick={props.onClick}>Edit</span>
}

const AccountInfo = props => {
  const store = MyAccountStore.useContainer();
  const auth = AuthenticationStore.useContainer();
  const descRef = useRef(null);
  const [discordAccount, setDiscordAccount] = useState(null);
  const [discordSettingsError, setDiscordSettingsError] = useState(null);
  const [discordStatusMessage, setDiscordStatusMessage] = useState(null);
  const [logoPreference, updateLogoPreference] = useState(getLogoPreference);

  const cardStyles = useCardStyles();
  const discordStyles = useDiscordStyles();
  const s = useFormStyles();

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams(window.location.search);
    const linkErrors = {
      already_connected: 'A Discord account is already linked to this Chocoria account.',
      already_linked: 'That Discord account is linked to another Chocoria account.',
      cancelled: 'Discord linking was cancelled.',
      invalid_state: 'Discord linking expired. Please try again.',
      link_login_required: 'Sign in with your Chocoria security cookie before linking Discord.',
      link_session_expired: 'Your Chocoria session changed during Discord linking. Please try again.',
      not_configured: 'Discord linking is not configured yet.',
      provider_error: 'Discord linking failed. Please try again.',
    };
    const discordError = params.get('discordError');
    const discordLinked = params.get('discordLinked');
    if (discordError && linkErrors[discordError]) {
      setDiscordSettingsError(linkErrors[discordError]);
    } else if (discordLinked === '1') {
      setDiscordStatusMessage('Discord account linked successfully.');
    }

    getDiscordAccount().then(account => {
      if (active) setDiscordAccount(account);
    }).catch(() => {
      if (active) setDiscordSettingsError("Could not load Discord settings.");
    });
    return () => {
      active = false;
    };
  }, []);

  const updateDiscordVisibility = async (event) => {
    const showOnProfile = event.currentTarget.checked;
    const previousValue = discordAccount.showOnProfile;
    setDiscordAccount({ ...discordAccount, showOnProfile });
    setDiscordSettingsError(null);
    try {
      await setDiscordProfileVisibility({ showOnProfile });
    } catch (error) {
      setDiscordAccount(current => ({ ...current, showOnProfile: previousValue }));
      setDiscordSettingsError("Could not save your Discord profile setting. Please try again.");
    }
  };

  return <div className='row'>
    <div className='col-12 mt-2'>
      <Subtitle>Account Info</Subtitle>
      <div className={cardStyles.card + ' p-3'}>
        <p className={s.accountInfoLabel}>Username: <span className={s.accountInfoValue}>{auth.username}</span> <EditButton onClick={() => {
          store.setModal('CHANGE_USERNAME');
        }}></EditButton></p>
        <p className={s.accountInfoLabel}>Password: <span className={s.accountInfoValue}>**********</span> <EditButton onClick={() => {
          store.setModal('CHANGE_PASSWORD');
        }}></EditButton></p>
        <p className={s.accountInfoLabel}>Email Address: <span className={s.accountInfoValue}>{store.email}</span> <EditButton onClick={() => {
          store.setModal('CHANGE_EMAIL');
        }}></EditButton></p>
      </div>
    </div>
    <div className='col-12 mt-2'>
      <Subtitle>Discord</Subtitle>
      <div className={cardStyles.card + ' p-3'}>
        {discordSettingsError && <p className='text-danger' role='alert'>{discordSettingsError}</p>}
        {!discordAccount ? (
          !discordSettingsError &&           <p className='mb-0'>Loading Discord settings...</p>
        ) : !discordAccount.linked ? (
          <>
            <p className='mb-2'>No Discord account is linked to this account.</p>
            <a className='btn btn-primary btn-sm' href='/auth/discord?handler=BeginLink'>
              Connect Discord
            </a>
          </>
        ) : <>
          <div className={discordStyles.identityRow}>
            {discordAccount.avatarUrl &&
              <img src={discordAccount.avatarUrl} alt='' className={discordStyles.avatar}/>}
            <div className={discordStyles.identityDetails}>
              <div className={discordStyles.connectedLabel}>
                <img src='/assets/discord-icon.png' alt='' className={discordStyles.discordIcon}/>
                Discord connected
              </div>
              <div className={discordStyles.accountName}>{discordAccount.username}</div>
              {discordAccount.displayName !== discordAccount.username &&
                <small className='text-muted'>{discordAccount.displayName}</small>}
            </div>
            <a className='btn btn-default btn-sm' href={discordAccount.profileUrl} target='_blank' rel='noopener noreferrer'>
              Open profile
            </a>
          </div>
          <div className='d-flex align-items-center justify-content-between border-top mt-3 pt-2'>
            <span className='text-muted'>Discord ID</span>
            <code>{discordAccount.discordId}</code>
          </div>
          <div className='form-check mt-3'>
            <input
              id='showDiscordOnProfile'
              className='form-check-input'
              type='checkbox'
              checked={discordAccount.showOnProfile}
              onChange={updateDiscordVisibility}
            />
            <label className='form-check-label' htmlFor='showDiscordOnProfile'>
              Show my Discord link on my public profile
            </label>
          </div>
        </>}
        {discordStatusMessage && <p className='text-success mt-2 mb-0' role='status'>{discordStatusMessage}</p>}
      </div>
    </div>
    <div className='col-12 mt-2'>
      <Subtitle>Personal</Subtitle>
      <div className={cardStyles.card + ' p-3'}>
        <textarea ref={descRef} className={s.descInput} rows={3} defaultValue={store.description}></textarea>
        <p className='mb-0 font-size-12'>Do not provide any details that can be used to identify you outside ROBLOX.</p>
        <div className='mt-1'>
          <div className='row'>
            <div className='col pe-0'>
              <input className={'form-control ' + s.select + ' ' + s.disabled} value='Birthday' readOnly={true} type='text'></input>
            </div>
            <div className='col ps-0 pe-0'>
              <select className={'form-control ' + s.select}>
                <option value='1'>January</option>
                <option value='2'>February</option>
                <option value='3'>March</option>
                <option value='4'>April</option>
                <option value='5'>May</option>
                <option value='6'>June</option>
                <option value='7'>July</option>
                <option value='8'>August</option>
                <option value='9'>September</option>
                <option value='10'>October</option>
                <option value='11'>November</option>
                <option value='12'>December</option>
              </select>
            </div>
            <div className='col ps-0 pe-0'>
              <select className={'form-control ' + s.select}>
                {[... new Array(31)].map((v, i) => {
                  return <option value={i + 1} key={i}>{i + 1}</option>
                })}
              </select>
            </div>
            <div className='col ps-0'>
              <select className={'form-control ' + s.select}>
                {[... new Array(100)].map((v, i) => {
                  return <option value={2016 - i} key={i}>{2016 - i}</option>
                })}
              </select>
            </div>
          </div>
        </div>
        <div className='mt-2'>
          <div className='row'>
            <div className='col pe-0'>
              <input className={'form-control ' + s.select + ' ' + s.disabled} value='Gender' readOnly={true} type='text'></input>
            </div>
            <GenderSelection id={2} displayName='Male'></GenderSelection>
            <GenderSelection id={3} displayName='Female'></GenderSelection>
          </div>
        </div>
        <div className='mt-1 mb-4'>
          <div className={s.saveButtonWrapper}>
            <button className={s.saveButton} onClick={() => {
              // todo: gender, birthdate
              setUserDescription({
                newDescription: descRef.current.value,
              });
            }}>Save</button>
          </div>
        </div>
        <div className='mt-4 mb-4'>&emsp;</div>
      </div>
    </div>
    {getFlag('settingsPageThemeSelectorEnabled', false) &&
      <div className='col-12 mt-2'>
        <Subtitle>Extensions</Subtitle>
        <div className={cardStyles.card + ' p-3'}>
          <div className='row mt-1'>
            <div className='col pe-0'>
              <input className={'form-control ' + s.select + ' ' + s.disabled} value='Website Theme' readOnly={true} type='text'></input>
            </div>
            <div className='col ps-0 pe-0'>
              <select className={'form-control ' + s.select} value={getTheme()} onChange={(ev) => {
                setTheme(ev.currentTarget.value);
                window.location.reload();
              }}>
                <option value='light'>Brown (Default)</option>
                <option value='classicBlue'>2015 Roblox Theme</option>
                <option value='obc2016'>OBC Theme</option>
              </select>
            </div>
          </div>
          <div className='row mt-2'>
            <div className='col pe-0'>
              <input className={'form-control ' + s.select + ' ' + s.disabled} value='Original Roblox Logos' readOnly={true} type='text'></input>
            </div>
            <div className='col ps-0 pe-0'>
              <select className={'form-control ' + s.select} value={logoPreference} onChange={(ev) => {
                const preference = ev.currentTarget.value;
                setLogoPreference(preference);
                updateLogoPreference(preference);
              }}>
                <option value={defaultPreference}>Disabled</option>
                <option value={alternatePreference}>Enabled</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    }
  </div>
}

export default AccountInfo;