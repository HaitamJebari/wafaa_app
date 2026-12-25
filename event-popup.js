/*! WAFAA – event image popup
 *  One file for the whole website. Add this single line before <script src="/event-popup.js" defer></script>
</body> on every page:
 *      <script src="/event-popup.js" defer></script>
 *  Edit ONLY the EVENT block below – every page updates at once.
 */
(function () {
  'use strict';

  /* =====================  EDIT HERE  ===================== */
  var EVENT = {
    enabled: true,

    // Change this id for every NEW event: everyone sees the new popup once, again.
    id: 'upcoming-event-1',

    // Your flyer / poster (JPG, PNG, WebP or SVG). Portrait or landscape both work.
    image: '/event-popup-placeholder.svg',
    alt: 'Upcoming WAFAA event',

    // Optional button under the image. Leave link '' for an image-only popup.
    link: '',
    linkLabel: 'Learn more',

    // Optional visibility window, format YYYY-MM-DD (inclusive). '' = no limit.
    // After "end" the popup disappears by itself - no need to edit the site.
    start: '',
    end: '',

    delaySeconds: 1.2,       // wait before opening
    showAgainAfterDays: 0    // 0 = once per visitor, 7 = again after a week, ...
  };
  /* ======================================================= */

  // optional per-page override:  <script>window.WAFAA_EVENT_POPUP = { image: '...' }</script>
  if (window.WAFAA_EVENT_POPUP) {
    for (var k in window.WAFAA_EVENT_POPUP) EVENT[k] = window.WAFAA_EVENT_POPUP[k];
  }

  var KEY = 'wafaa-event-popup:' + EVENT.id;
  var forced = /[?&]popup=1(&|$)/.test(location.search);   // ?popup=1 = preview, ignores "already seen"

  /* ---------- storage that never throws ---------- */
  function store() {
    try { var s = window.localStorage; s.setItem('__t', '1'); s.removeItem('__t'); return s; } catch (e) { }
    try { return window.sessionStorage; } catch (e) { }
    return null;
  }
  var storage = store();
  function seenRecently() {
    if (!storage) return false;
    var t;
    try { t = parseInt(storage.getItem(KEY), 10); } catch (e) { return false; }
    if (!t) return false;
    if (!EVENT.showAgainAfterDays) return true;
    return Date.now() - t < EVENT.showAgainAfterDays * 864e5;
  }
  function markSeen() { try { storage && storage.setItem(KEY, String(Date.now())); } catch (e) { } }

  /* ---------- should it show? ---------- */
  function inWindow() {
    var now = Date.now();
    if (EVENT.start && now < new Date(EVENT.start + 'T00:00:00').getTime()) return false;
    if (EVENT.end && now > new Date(EVENT.end + 'T23:59:59').getTime()) return false;
    return true;
  }
  if (!forced && (!EVENT.enabled || !inWindow() || seenRecently())) return;

  function start() {
    // load the image first: if it is missing, nothing appears (no empty box)
    var probe = new Image();
    probe.onload = function () { setTimeout(open, forced ? 0 : Math.max(0, EVENT.delaySeconds * 1000)); };
    probe.onerror = function () { if (window.console) console.warn('[event-popup] image not found:', EVENT.image); };
    probe.src = EVENT.image;
  }

  /* ---------- build + open ---------- */
  function open() {
    if (document.querySelector('.wfp')) return;
    markSeen();

    var css = document.createElement('style');
    css.textContent =
      '.wfp{position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;padding:20px;' +
      'opacity:0;transition:opacity .3s ease}' +
      '.wfp.is-on{opacity:1}' +
      '.wfp__bg{position:absolute;inset:0;background:rgba(17,24,47,.74);-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px)}' +
      '.wfp__box{position:relative;display:flex;flex-direction:column;max-width:100%;max-height:100%;overflow:hidden;' +
      'border-radius:20px;background:#fffdf9;box-shadow:0 30px 80px rgba(0,0,0,.45);outline:0;' +
      'transform:translateY(18px) scale(.95);transition:transform .38s cubic-bezier(.2,.8,.2,1)}' +
      '.wfp.is-on .wfp__box{transform:none}' +
      '.wfp__media{display:block;min-height:0}' +
      '.wfp__img{display:block;width:auto;height:auto;max-width:min(calc(100vw - 40px),640px);' +
      'max-height:calc(100vh - 40px - var(--wfp-cta,0px));max-height:calc(100dvh - 40px - var(--wfp-cta,0px));object-fit:contain}' +
      '.wfp--cta{--wfp-cta:68px}' +
      '.wfp__cta{display:flex;align-items:center;justify-content:center;gap:8px;min-height:68px;padding:0 20px;flex:none;' +
      'background:#f25d4d;color:#fff;font:700 15px/1.2 Inter,system-ui,sans-serif;letter-spacing:.02em;text-decoration:none;transition:background .2s}' +
      '.wfp__cta:hover{background:#d94c3e}' +
      '.wfp__x{position:absolute;top:10px;right:10px;z-index:2;width:44px;height:44px;border:0;border-radius:50%;cursor:pointer;' +
      'background:rgba(17,24,47,.72);color:#fff;font:400 26px/1 Arial,sans-serif;display:grid;place-items:center;' +
      '-webkit-tap-highlight-color:transparent;transition:background .2s,transform .2s}' +
      '.wfp__x:hover{background:#f25d4d;transform:rotate(90deg)}' +
      '.wfp a:focus-visible,.wfp button:focus-visible{outline:3px solid #f7c2a8;outline-offset:2px}' +
      '@media (prefers-reduced-motion:reduce){.wfp,.wfp__box,.wfp__x{transition:none!important}}';
    document.head.appendChild(css);

    var hasLink = !!EVENT.link;
    var root = document.createElement('div');
    root.className = 'wfp' + (hasLink ? ' wfp--cta' : '');
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', EVENT.alt || 'Upcoming event');

    var bg = document.createElement('div'); bg.className = 'wfp__bg';
    var box = document.createElement('div'); box.className = 'wfp__box'; box.tabIndex = -1;

    var x = document.createElement('button');
    x.type = 'button'; x.className = 'wfp__x'; x.setAttribute('aria-label', 'Close'); x.innerHTML = '&times;';

    var img = document.createElement('img');
    img.className = 'wfp__img'; img.src = EVENT.image; img.alt = EVENT.alt || ''; img.decoding = 'async';

    var media;
    if (hasLink) { media = document.createElement('a'); media.href = EVENT.link; media.tabIndex = -1; }   // image is clickable; the button below is the keyboard stop
    else { media = document.createElement('div'); }
    media.className = 'wfp__media';
    media.appendChild(img);

    box.appendChild(x);
    box.appendChild(media);
    if (hasLink) {
      var cta = document.createElement('a');
      cta.className = 'wfp__cta'; cta.href = EVENT.link;
      cta.textContent = (EVENT.linkLabel || 'Learn more') + ' \u2192';
      box.appendChild(cta);
    }
    root.appendChild(bg); root.appendChild(box);
    document.body.appendChild(root);

    // lock page scroll while open
    var html = document.documentElement, body = document.body;
    var prevHtml = html.style.overflow, prevBody = body.style.overflow;
    html.style.overflow = 'hidden'; body.style.overflow = 'hidden';

    var opener = document.activeElement;
    requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('is-on'); x.focus(); }); });

    function close() {
      document.removeEventListener('keydown', onKey, true);
      root.classList.remove('is-on');
      html.style.overflow = prevHtml; body.style.overflow = prevBody;
      setTimeout(function () { root.remove(); css.remove(); }, 320);
      if (opener && opener.focus) { try { opener.focus({ preventScroll: true }); } catch (e) { } }
    }

    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key !== 'Tab') return;
      var f = box.querySelectorAll('a[href]:not([tabindex="-1"]),button');
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === box)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }

    x.addEventListener('click', close);
    bg.addEventListener('click', close);
    root.addEventListener('click', function (e) { if (e.target === root) close(); });
    document.addEventListener('keydown', onKey, true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
