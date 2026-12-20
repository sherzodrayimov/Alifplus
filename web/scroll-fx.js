(function () {
  'use strict';

  var motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var converter = document.querySelector('.alif-quick-conv-sec');
  if (converter) {
    var example = document.createElement('div');
    example.className = 'alif-story-showcase';
    example.innerHTML = '<div class="alif-story-label">Konverter qanday ishlaydi?</div>' +
      '<p class="alif-story-line">' +
        '<span class="alif-story-example"><small>Asl matn</small>Choy haqida ChatGPT bilan gaplashdik.</span>' +
        '<span class="alif-story-example"><small>Natija</small><strong>Çoy</strong> haqida <span class="alif-story-kept">ChatGPT</span> bilan <strong>gaplaşdik</strong>.</span>' +
      '</p>';
    converter.appendChild(example);
    if ('IntersectionObserver' in window && !motion.matches) {
      var observer = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) {
          example.classList.add('alif-story-visible');
          observer.disconnect();
        }
      }, { threshold: 0.25 });
      observer.observe(example);
    }
  }

  var bar = document.createElement('div');
  bar.className = 'alif-scroll-bar';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  var frame = 0;
  function update() {
    if (frame) return;
    frame = requestAnimationFrame(function () {
      var root = document.documentElement;
      var range = Math.max(1, root.scrollHeight - root.clientHeight);
      var progress = Math.max(0, Math.min(1, window.scrollY / range));
      bar.style.transform = 'scaleX(' + progress + ')';
      frame = 0;
    });
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();
