/* Application form rules, shared by the browser (window.ApplyRules) and the server (require).
   One set of rules means the client and the server can never disagree. */
(function (root) {
  'use strict';

  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  /** Only http and https links are allowed. javascript:, data: and others are refused. */
  function isSafeUrl(text) {
    throw new Error('TODO: isSafeUrl (use new URL(text) inside try/catch and check url.protocol)');
  }

  /**
   * input = { name, email, portfolio_url, message }
   * returns { ok: boolean, errors: { field: message }, clean: { trimmed values } }
   * Rules: name 2-80 characters after trimming; email must match EMAIL (max 254);
   * portfolio_url optional but must be safe when given; message optional, max 1000 characters.
   */
  function validateApplication(input) {
    throw new Error('TODO: validateApplication');
  }

  const api = { isSafeUrl, validateApplication, EMAIL };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ApplyRules = api;
})(this);
