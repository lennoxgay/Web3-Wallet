const ADDRESS_KEY = "mwallet.address";
const CHAIN_KEY = "mwallet.chain";
const PHRASE_KEY = "mwallet.phrase";

function localStore() {
  if (!window.chrome?.runtime?.id) return null;
  return window.chrome.storage?.local || null;
}

function storageGet(key) {
  const area = localStore();
  if (!area) return Promise.resolve(sessionStorage.getItem(key));

  return new Promise((resolve) => {
    area.get([key], (result) => {
      if (window.chrome.runtime?.lastError) {
        resolve(sessionStorage.getItem(key));
        return;
      }
      resolve(result?.[key] ?? null);
    });
  });
}

function storageSet(key, value) {
  const area = localStore();
  if (!area) {
    if (value == null) sessionStorage.removeItem(key);
    else sessionStorage.setItem(key, value);
    return;
  }

  if (value == null) area.remove(key);
  else area.set({ [key]: value });
}

export function readSession() {
  return Promise.all([
    storageGet(ADDRESS_KEY),
    storageGet(CHAIN_KEY),
    storageGet(PHRASE_KEY),
  ]).then(([address, chain, phrase]) => ({ address, chain, phrase }));
}

export function saveAddress(address) {
  storageSet(ADDRESS_KEY, address);
}

export function saveChain(chain) {
  storageSet(CHAIN_KEY, chain);
}

export function savePhrase(phrase) {
  storageSet(PHRASE_KEY, phrase);
}
