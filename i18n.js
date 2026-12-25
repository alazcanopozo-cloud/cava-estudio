/* CAVA Estudio — shared language helper (ES / EN / PT-BR).
 *
 * Each page keeps its own copy in `_i18n = { es, en, pt }` and calls into this
 * file for the parts that must behave identically everywhere: which language
 * to start in, remembering the choice across pages, the ES / PT / EN switcher
 * buttons and the <html lang> / <title> / description tags.
 *
 * Language choice order: ?lang=xx in the URL → the one saved in this browser →
 * Portuguese if the browser is set to Portuguese → Spanish (the default).
 * Browsers set to English are NOT switched automatically, on purpose: search
 * engines crawl in English and would otherwise index the English copy as the
 * main one.
 */
(function () {
  var LANGS = { es: 1, en: 1, pt: 1 };
  var HTML_LANG = { es: 'es', en: 'en', pt: 'pt-BR' };
  var OG_LOCALE = { es: 'es_CL', en: 'en_US', pt: 'pt_BR' };

  function ok(v) { return typeof v === 'string' && LANGS[v] === 1; }

  function initialLang() {
    try {
      var q = new URLSearchParams(window.location.search).get('lang');
      q = q ? q.toLowerCase().slice(0, 2) : '';
      if (ok(q)) { try { localStorage.setItem('cava-lang', q); } catch (e) {} return q; }
    } catch (e) {}
    try {
      var saved = localStorage.getItem('cava-lang');
      if (ok(saved)) return saved;
    } catch (e) {}
    try {
      if (((navigator.language || '') + '').toLowerCase().indexOf('pt') === 0) return 'pt';
    } catch (e) {}
    return 'es';
  }

  // Remember the choice and mirror it in the address bar (?lang=en / ?lang=pt;
  // Spanish is the clean URL) so a shared link opens in the same language.
  function persist(l) {
    try { localStorage.setItem('cava-lang', l); } catch (e) {}
    try {
      var u = new URL(window.location.href);
      if (l === 'es') u.searchParams.delete('lang'); else u.searchParams.set('lang', l);
      window.history.replaceState(null, '', u.toString());
    } catch (e) {}
  }

  function setMeta(sel, attr, value) {
    var el = document.querySelector(sel);
    if (el && value) el.setAttribute(attr, value);
  }

  // The <helmet> block re-asserts its Spanish title on every render, so this
  // runs after mount and after every update.
  function applyMeta(t, l) {
    try {
      document.documentElement.lang = HTML_LANG[l] || 'es';
      if (t && t.docTitle) {
        document.title = t.docTitle;
        setMeta('meta[property="og:title"]', 'content', t.docTitle);
        setMeta('meta[name="twitter:title"]', 'content', t.docTitle);
      }
      if (t && t.docDesc) {
        setMeta('meta[name="description"]', 'content', t.docDesc);
        setMeta('meta[property="og:description"]', 'content', t.docDesc);
        setMeta('meta[name="twitter:description"]', 'content', t.docDesc);
      }
      setMeta('meta[property="og:locale"]', 'content', OG_LOCALE[l] || 'es_CL');
    } catch (e) {}
  }

  function btnStyle(active, size) {
    return 'background:none; border:none; border-bottom:1px solid ' + (active ? 'var(--text)' : 'transparent') +
      '; padding:8px 6px 4px; margin:0; cursor:pointer; font-family:inherit; font-size:' + (size || 10) +
      'px; letter-spacing:0.06em; color:' + (active ? 'var(--text)' : 'var(--secondary)') + ';';
  }

  // Everything the language switcher markup needs, ready to spread into renderVals().
  function vals(cmp, lang) {
    return {
      setLangEs: function () { cmp.setLang('es'); },
      setLangPt: function () { cmp.setLang('pt'); },
      setLangEn: function () { cmp.setLang('en'); },
      langEsStyle: btnStyle(lang === 'es'),
      langPtStyle: btnStyle(lang === 'pt'),
      langEnStyle: btnStyle(lang === 'en'),
      langEsStyleM: btnStyle(lang === 'es', 13),
      langPtStyleM: btnStyle(lang === 'pt', 13),
      langEnStyleM: btnStyle(lang === 'en', 13),
      langEsPressed: String(lang === 'es'),
      langPtPressed: String(lang === 'pt'),
      langEnPressed: String(lang === 'en')
    };
  }

  window.CAVA_I18N = {
    initialLang: initialLang,
    persist: persist,
    applyMeta: applyMeta,
    btnStyle: btnStyle,
    vals: vals
  };
})();

/* Mobile touch targets: enlarge the tappable area of small links and the menu
 * button without moving anything (padding is cancelled by a negative margin),
 * and keep the footer text readable. */
(function () {
  try {
    var st = document.createElement('style');
    st.textContent = '@media (max-width:767px){' +
      '.nav-burger{padding:14px 16px !important;margin:-10px -12px !important}' +
      '.cu-back,.cu-scroll{display:inline-block;padding:14px 6px;margin-top:-14px;margin-bottom:-14px;margin-left:-6px;margin-right:-6px}' +
      '.cu-back{margin-bottom:calc(clamp(28px,4vw,48px) - 14px)}' +
      'footer a{display:inline-block;padding:14px 6px;margin:-14px -6px}' +
      '.mobile-menu a{display:block;padding:10px 8px;margin:-10px -8px}' +
      'footer{font-size:12px !important}' +
      '}';
    document.head.appendChild(st);
  } catch (e) {}
})();
