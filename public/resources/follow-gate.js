/* Follow @0xarewah on X to unlock the downloadable field guide PDFs.
   Client-side only. Reading the guides, the city, Campus, Playground and Scam Inbox stay open.
   Follow only: never asks for likes, reposts or comments. */
(function () {
  var KEY = 'gd.resources.follow_unlocked.v1';
  var FOLLOW_URL = 'https://x.com/intent/follow?screen_name=0xarewah';
  var root = document.documentElement;

  // Match the game's Settings > Theme choice (gd.ui = 'light'), before first paint.
  try { if (localStorage.getItem('gd.ui') === 'light') root.dataset.ui = 'light'; } catch (e) {}

  function isUnlocked() {
    try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; }
  }
  function saveUnlocked() {
    try { localStorage.setItem(KEY, '1'); } catch (e) {}
  }

  var downloads = [];
  var gate = null;
  var pendingHref = null;

  function downloadLinks() {
    return Array.prototype.slice.call(document.querySelectorAll('a[href^="/resources/"][href$=".pdf"]'));
  }

  function setDownloads(unlocked) {
    downloads.forEach(function (a) {
      if (unlocked) {
        a.classList.remove('gd-dl-locked');
        a.removeAttribute('aria-describedby');
        if (a.dataset.gdLabel) a.innerHTML = a.dataset.gdLabel;
      } else {
        if (!a.dataset.gdLabel) a.dataset.gdLabel = a.innerHTML;
        a.classList.add('gd-dl-locked');
        a.setAttribute('aria-describedby', 'gd-follow-title');
        var arrow = a.querySelector('span[aria-hidden]');
        a.textContent = 'Follow to download ';
        var lock = document.createElement('span');
        lock.setAttribute('aria-hidden', 'true');
        lock.className = 'gd-dl-lock';
        lock.textContent = '\u2193';
        a.appendChild(lock);
        void arrow;
      }
    });
    document.querySelectorAll('[data-gd-quiet]').forEach(function (q) {
      q.textContent = unlocked
        ? 'Your PDF downloads are unlocked. Thank you for following @0xarewah.'
        : 'Free to read here. Follow @0xarewah on X to download the PDF.';
    });
  }

  function buildGate() {
    var el = document.createElement('section');
    el.className = 'gd-follow-gate';
    el.id = 'gd-follow-gate';
    el.setAttribute('aria-labelledby', 'gd-follow-title');
    el.innerHTML =
      '<div class="gd-follow-copy">' +
        '<p class="gd-follow-kicker">Free PDF downloads</p>' +
        '<h2 id="gd-follow-title">Follow @0xarewah on X to unlock</h2>' +
        '<p class="gd-follow-text">Every guide stays free to read on this site. To download the PDFs, follow @0xarewah on X. A follow is all it takes, with no likes, reposts or comments needed.</p>' +
      '</div>' +
      '<div class="gd-follow-actions">' +
        '<a class="gd-follow-btn" href="' + FOLLOW_URL + '" target="_blank" rel="noopener noreferrer">Follow @0xarewah on X <span aria-hidden="true">\u2197</span></a>' +
        '<button type="button" class="gd-follow-confirm" hidden>I followed @0xarewah, unlock resources</button>' +
        '<p class="gd-follow-status" role="status" aria-live="polite"></p>' +
      '</div>';
    return el;
  }

  function placeGate() {
    gate = buildGate();
    var rows = document.querySelector('.library .rows');
    if (rows) { rows.parentNode.insertBefore(gate, rows); return; }
    var dl = document.querySelector('.detail-copy a[download], .detail-copy a[href$=".pdf"]');
    if (dl) {
      var anchor = dl.nextElementSibling && dl.nextElementSibling.classList.contains('quiet') ? dl.nextElementSibling : dl;
      anchor.parentNode.insertBefore(gate, anchor.nextSibling);
      gate.classList.add('gd-follow-gate-detail');
      return;
    }
    var main = document.getElementById('main') || document.body;
    main.appendChild(gate);
  }

  function unlock(focusDownload) {
    saveUnlocked();
    root.classList.remove('gd-res-locked');
    root.classList.add('gd-res-unlocked');
    setDownloads(true);
    if (gate) {
      gate.classList.add('is-unlocked');
      gate.innerHTML =
        '<div class="gd-follow-copy">' +
          '<p class="gd-follow-kicker">Unlocked</p>' +
          '<h2 id="gd-follow-title">Your PDF downloads are ready.</h2>' +
          '<p class="gd-follow-text">Thank you for following @0xarewah. The three field guide PDFs are unlocked on this device.</p>' +
        '</div>';
    }
    if (focusDownload && pendingHref) {
      var target = downloads.filter(function (a) { return a.getAttribute('href') === pendingHref; })[0];
      if (target) { target.focus({ preventScroll: true }); target.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    }
    pendingHref = null;
  }

  function wireGate() {
    var follow = gate.querySelector('.gd-follow-btn');
    var confirm = gate.querySelector('.gd-follow-confirm');
    var status = gate.querySelector('.gd-follow-status');
    var timer = null;
    follow.addEventListener('click', function () {
      if (timer || !confirm.hidden) return;
      gate.classList.add('is-verifying');
      status.textContent = 'Opening X in a new tab. Checking in a moment.';
      timer = setTimeout(function () {
        timer = null;
        gate.classList.remove('is-verifying');
        confirm.hidden = false;
        status.textContent = 'Once you have followed @0xarewah, tap below to unlock the PDFs.';
        try { confirm.focus({ preventScroll: true }); } catch (e) {}
      }, 2500);
    });
    confirm.addEventListener('click', function () { unlock(true); });
  }

  function onDownloadClick(e) {
    if (!root.classList.contains('gd-res-locked')) return;
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      // Still keep locked downloads from starting on modified clicks.
    }
    e.preventDefault();
    pendingHref = e.currentTarget.getAttribute('href');
    if (gate) {
      gate.scrollIntoView({ block: 'center', behavior: 'smooth' });
      gate.classList.remove('is-nudged');
      void gate.offsetWidth;
      gate.classList.add('is-nudged');
      var follow = gate.querySelector('.gd-follow-btn') || gate.querySelector('.gd-follow-confirm');
      if (follow) setTimeout(function () { try { follow.focus({ preventScroll: true }); } catch (err) {} }, 350);
    }
  }

  function init() {
    downloads = downloadLinks();
    document.querySelectorAll('.detail-copy .quiet').forEach(function (q) { q.setAttribute('data-gd-quiet', ''); });
    downloads.forEach(function (a) { a.addEventListener('click', onDownloadClick); });

    if (isUnlocked()) {
      root.classList.add('gd-res-unlocked');
      setDownloads(true);
      return;
    }
    root.classList.add('gd-res-locked');
    setDownloads(false);
    placeGate();
    wireGate();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  // Keep tabs in sync if the visitor unlocks in another tab.
  window.addEventListener('storage', function (e) {
    if (e.key === KEY && e.newValue === '1' && root.classList.contains('gd-res-locked')) unlock(false);
  });
})();
