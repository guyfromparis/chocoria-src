const storageKey = 'rbx_logo_v1';
const defaultPreference = 'default';
const alternatePreference = 'alternate';

const getLogoPreference = () => {
  if (typeof window === 'undefined') return defaultPreference;
  return window.localStorage.getItem(storageKey) === alternatePreference
    ? alternatePreference
    : defaultPreference;
};

const setLogoPreference = preference => {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(
    storageKey,
    preference === alternatePreference ? alternatePreference : defaultPreference,
  );
};

export {
  getLogoPreference,
  setLogoPreference,
  defaultPreference,
  alternatePreference,
};
