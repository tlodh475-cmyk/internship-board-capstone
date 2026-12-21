(function (root) {
  'use strict';
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  async function fetchJson(url, options = {}) {
    const retries = options.retries ?? 2;
    const delayMs = options.delayMs ?? 400;
    const fetchImpl = options.fetchImpl ?? fetch;
    const init = options.init ?? {};
    let lastError = null;

    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const response = await fetchImpl(url, init);
        let body = null;
        try { body = await response.json(); } catch { body = null; }
        if (response.status >= 500) throw new Error(`HTTP ${response.status}`);
        return { status: response.status, body };
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        if (attempt < retries) await sleep(delayMs * Math.pow(2, attempt));
      }
    }
    throw lastError || new Error('Request failed');
  }

  const api = { fetchJson, sleep };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Net = api;
})(this);
