(function () {
  var root = document.documentElement;
  var params = new URLSearchParams(location.search);
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isStatic = params.get('static') === '1' || reduce;
  if (isStatic) root.classList.add('no-motion');
  if (params.get('shot') === '1') root.classList.add('shot');

  // smooth scroll (Lenis)
  if (!isStatic && window.Lenis && params.get('nolenis') !== '1') {
    var lenis = new Lenis({ duration: 1.1, smoothWheel: true, wheelMultiplier: 1, touchMultiplier: 1.6 });
    function raf(t) { lenis.raf(t); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);
    window.__lenis = lenis;
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var el = document.querySelector(a.getAttribute('href'));
        if (!el) return;
        e.preventDefault();
        lenis.scrollTo(el, { offset: 0 });
      });
    });
  }

  // hero line reveal on load
  function loaded() { requestAnimationFrame(function () { document.body.classList.add('is-loaded'); }); }
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(loaded); } else { loaded(); }
  setTimeout(loaded, 1200);

  // scroll reveals
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('[data-reveal], .project').forEach(function (el) { io.observe(el); });

  // accordion
  function setOpen(article, open) {
    var btn = article.querySelector('.project__row');
    var body = article.querySelector('.project__body');
    article.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) body.removeAttribute('inert'); else body.setAttribute('inert', '');
  }
  document.querySelectorAll('.project').forEach(function (article) {
    var btn = article.querySelector('.project__row');
    btn.addEventListener('click', function () {
      setOpen(article, !article.classList.contains('is-open'));
    });
  });

  // offsets for screenshots: ?measure=1
  if (params.get('measure') === '1') {
    setTimeout(function () {
      var out = {};
      [['work', '#work'], ['services', '#services'], ['about', '#about'], ['contact', '#contact'], ['foot', '.foot'], ['hero', '.hero']].forEach(function (pair) {
        var el = document.querySelector(pair[1]);
        if (el) { var r = el.getBoundingClientRect(); out[pair[0]] = [Math.round(r.top + window.scrollY), Math.round(r.height)]; }
      });
      out.doc = [document.body.scrollHeight, 0];
      document.title = 'M' + JSON.stringify(out);
    }, 1600);
  }

  // deep link for previews: ?open=p-1
  var open = params.get('open');
  if (open) {
    var target = document.getElementById(open);
    if (target) setOpen(target.closest('.project'), true);
  }
})();
