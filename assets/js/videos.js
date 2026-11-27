/* Portfolio videos: play once, on their own, when they scroll into view.
   No loop, no play-button overlay. After playing they rest on the last frame.
   If a phone blocks autoplay (e.g. iPhone Low Power Mode), the cover image shows
   instead of a play button, and the video tries again on the visitor's first touch. */
(function () {
  var css = document.createElement('style');
  css.textContent =
    'video::-webkit-media-controls-start-playback-button{display:none!important;-webkit-appearance:none}' +
    'video::-webkit-media-controls-overlay-play-button{display:none!important}' +
    'video::-webkit-media-controls{display:none!important}';
  document.head.appendChild(css);

  var vids = Array.prototype.slice.call(document.querySelectorAll('video'));
  if (!vids.length) return;

  vids.forEach(function (v) {
    v.loop = false; v.removeAttribute('loop');
    v.autoplay = false; v.removeAttribute('autoplay');
    v.muted = true; v.setAttribute('muted', '');
    v.playsInline = true; v.setAttribute('playsinline', '');
    v.removeAttribute('controls');
    v.addEventListener('ended', function () { v.dataset.played = '1'; });
  });

  function tryPlay(v) {
    if (v.dataset.played || !v.paused) return;
    var p = v.play();
    if (p && p.catch) p.catch(function () {});
  }
  function visible(v) {
    var r = v.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight && r.width > 0;
  }

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) tryPlay(e.target); });
    }, { threshold: 0.35 });
    vids.forEach(function (v) { io.observe(v); });
  } else {
    vids.forEach(tryPlay);
  }

  function wake() { vids.forEach(function (v) { if (visible(v)) tryPlay(v); }); }

  /* Backup for the observer: also check on scroll (any scroll container, including the homepage binder). */
  var ticking = false;
  document.addEventListener('scroll', function () {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { ticking = false; vids.forEach(function (v) {
      var r = v.getBoundingClientRect();
      if (r.width > 0 && r.top < innerHeight * 0.75 && r.bottom > innerHeight * 0.25) tryPlay(v);
    }); });
  }, { passive: true, capture: true });
  ['touchstart', 'touchend', 'click'].forEach(function (t) {
    document.addEventListener(t, wake, { passive: true });
  });
})();
