/* Google Analytics 4, measurement ID G-GLKBMS967K, loaded directly with gtag.js (no Tag Manager).
   Runs before gtag.js finishes loading, so the choices below apply from the first hit.
   - Statistics only: advertising storage and personalisation are always denied.
   - Opt-out: anyone who presses "Turn off analytics" on the privacy page gets hma-analytics-off in local storage,
     and GA is disabled for them (ga-disable flag), so nothing is sent at all. */
(function () {
  var ID = 'G-GLKBMS967K';
  var KEY = 'hma-analytics-off';
  var off = false;
  try { off = localStorage.getItem(KEY) === '1'; } catch (e) {}
  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: off ? 'denied' : 'granted' });
  if (off) window['ga-disable-' + ID] = true;
  // Share links carry the figures someone typed after the # sign. Never send that part: page address only.
  gtag('set', { page_location: location.origin + location.pathname + location.search });
  gtag('js', new Date());
  // Statistics only: Google Signals and ad personalisation off
  gtag('config', ID, { page_location: location.origin + location.pathname + location.search, allow_google_signals: false, allow_ad_personalization_signals: false });

  // Events. Names and ids only: no calculator inputs, results, or anything someone typed ever goes in.
  window.hmaTrack = function (name, params) { if (!off) gtag('event', name, params || {}); };

  // Outbound links, flagging social sites. The address is sent without its query or # part.
  var SOCIAL = /(^|\.)(facebook|fb|instagram|x|twitter|t|linkedin|lnkd|tiktok|youtube|youtu|reddit|whatsapp|wa|threads|bsky|pinterest)\.(com|be|me|net|app|co)$/;
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    var u; try { u = new URL(a.href, location.href); } catch (err) { return; }
    if (!/^https?:$/.test(u.protocol) || u.hostname === location.hostname) return;
    window.hmaTrack('outbound_link', { link_domain: u.hostname, link_url: u.origin + u.pathname, social: SOCIAL.test(u.hostname) ? 'yes' : 'no' });
  }, true);

  // Privacy page switch
  function wire() {
    var btn = document.querySelector('[data-analytics-toggle]'), state = document.querySelector('[data-analytics-state]');
    if (!btn) return;
    function show() {
      var isOff = false; try { isOff = localStorage.getItem(KEY) === '1'; } catch (e) {}
      btn.textContent = isOff ? 'Turn analytics back on' : 'Turn off analytics';
      if (state) state.textContent = isOff ? 'Analytics is off on this device.' : 'Analytics is on on this device.';
    }
    btn.hidden = false;
    btn.addEventListener('click', function () {
      try { if (localStorage.getItem(KEY) === '1') localStorage.removeItem(KEY); else localStorage.setItem(KEY, '1'); } catch (e) {}
      show();
    });
    show();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();
})();
