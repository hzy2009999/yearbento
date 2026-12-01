// YearBento Configuration & Offline License Key Verification
window.YEARBENTO_CONFIG = {
  brandName: "年迹 YearBento",
  brandTagline: "100% 本地隐私 · 一键生成 2026 年终述职与年度 Bento 战报",
  version: "1.0.0",
  earlyBirdPrice: "¥19.9",
  regularPrice: "¥29.9",
  supporterPrice: "¥49.9",
  // Replace with live checkout URLs once partner registers 面包多 / 爱发电
  checkout: {
    mianbaoduoUrl: "https://mbd.pub/o/bread/YZaWm5ZqbA==",
    afdianUrl: "https://ifdian.net/item/b11780a8eac611f192575254001e7c00",
    verifyWorkerUrl: "", // Optional Cloudflare Worker URL for automatic order verification
    isDemoCheckout: false
  },
  storageKeys: {
    state: "yearbento_studio_state_v1",
    license: "yearbento_pro_license_v1"
  }
};

window.YearBentoLicense = (function () {
  const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const SALT = "YB26-BENTOLAB-2026-SALT";

  function fnv1aHash(str) {
    let hash = 2166136261;
    for (let i = 0; i < str.length; i++) {
      hash ^= str.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  function computeChecksum(payload) {
    const h1 = fnv1aHash(SALT + "|" + payload);
    const h2 = fnv1aHash(payload + "|" + SALT + "|V2");
    const combined = (BigInt(h1) << 32n) | BigInt(h2);
    let out = "";
    let n = combined;
    for (let i = 0; i < 4; i++) {
      out += ALPHABET[Number(n % BigInt(ALPHABET.length))];
      n = n / BigInt(ALPHABET.length);
    }
    return out;
  }

  function normalizeKey(raw) {
    return String(raw || "").trim().toUpperCase().replace(/\s+/g, "");
  }

  function validateKey(raw) {
    const key = normalizeKey(raw);
    const match = /^YB26-([23456789A-HJ-NP-Z]{4})-([23456789A-HJ-NP-Z]{4})-([23456789A-HJ-NP-Z]{4})$/.exec(key);
    if (!match) {
      return { valid: false, reason: "格式应为 YB26-XXXX-XXXX-XXXX" };
    }
    const payload = `${match[1]}-${match[2]}`;
    const expected = computeChecksum(payload);
    if (match[3] !== expected) {
      return { valid: false, reason: "激活码校验失败，请检查是否输入有误" };
    }
    return { valid: true, key };
  }

  function isProUnlocked() {
    if (window.__YEARBENTO_OFFLINE_PRO__ === true) return true;
    try {
      const saved = localStorage.getItem(window.YEARBENTO_CONFIG.storageKeys.license);
      if (!saved) return false;
      const parsed = JSON.parse(saved);
      if (parsed && parsed.mode === "order" && parsed.verified === true) return true;
      if (parsed && parsed.key) return validateKey(parsed.key).valid;
    } catch (_) {
      return false;
    }
    return false;
  }

  function saveLicenseKey(raw) {
    const res = validateKey(raw);
    if (!res.valid) return res;
    try {
      localStorage.setItem(
        window.YEARBENTO_CONFIG.storageKeys.license,
        JSON.stringify({ mode: "key", key: res.key, activatedAt: new Date().toISOString() })
      );
    } catch (_) {}
    return res;
  }

  function clearLicense() {
    try {
      localStorage.removeItem(window.YEARBENTO_CONFIG.storageKeys.license);
    } catch (_) {}
  }

  return {
    computeChecksum,
    validateKey,
    isProUnlocked,
    saveLicenseKey,
    clearLicense
  };
})();
