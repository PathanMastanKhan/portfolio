import { CONFIG, hasSharedStore } from "../config";

/* Shared JSONBin record used by both the gallery ("photos") and the
   credits list ("projects"). Every save reads the latest record first and
   only changes its own key, so saving credits never wipes the photo list
   (and the other way round). */
const BIN_URL = `https://api.jsonbin.io/v3/b/${CONFIG.JSONBIN_BIN_ID}`;
const LOCAL_PREFIX = "pmk_store_";

async function fetchRecord() {
  const res = await fetch(`${BIN_URL}/latest`, {
    headers: { "X-Master-Key": CONFIG.JSONBIN_API_KEY },
  });
  if (!res.ok) throw new Error(`JSONBin load returned ${res.status}`);
  const data = await res.json();
  return data?.record || {};
}

const readLocal = (localKey, fallback) => {
  try {
    const v = JSON.parse(localStorage.getItem(localKey));
    return v ?? fallback;
  } catch {
    return fallback;
  }
};

export async function loadKey(key, fallback, localKey = LOCAL_PREFIX + key) {
  if (hasSharedStore()) {
    try {
      const record = await fetchRecord();
      return record[key] ?? fallback;
    } catch (e) {
      console.warn("JSONBin load failed, falling back to local storage.", e);
    }
  }
  return readLocal(localKey, fallback);
}

export async function saveKey(key, value, localKey = LOCAL_PREFIX + key) {
  if (hasSharedStore()) {
    try {
      const record = await fetchRecord();
      const res = await fetch(BIN_URL, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "X-Master-Key": CONFIG.JSONBIN_API_KEY,
        },
        body: JSON.stringify({ ...record, [key]: value }),
      });
      if (!res.ok) throw new Error(`JSONBin save returned ${res.status}`);
      return { ok: true };
    } catch (e) {
      console.warn("JSONBin save failed, saving locally instead.", e);
      localStorage.setItem(localKey, JSON.stringify(value));
      return { ok: false, error: e.message || String(e) };
    }
  }
  localStorage.setItem(localKey, JSON.stringify(value));
  return { ok: true };
}
