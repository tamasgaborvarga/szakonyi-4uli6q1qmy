/* Szakonyi Kft. — minimális interakciók (nincs függőség) */
(function () {
  var d = document, root = d.documentElement;
  root.classList.add('js');

  /* fejléc: árnyék görgetéskor */
  var header = d.querySelector('.site-header');
  function onScroll() { if (header) header.classList.toggle('is-scrolled', window.scrollY > 8); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* mobil menü */
  var burger = d.querySelector('.burger'), nav = d.getElementById('nav');
  function setMenu(open) {
    if (!burger || !nav) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Menü bezárása' : 'Menü megnyitása');
    nav.classList.toggle('open', open);
    d.body.classList.toggle('menu-open', open);
  }
  if (burger) {
    burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setMenu(false); burger.focus(); } });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    window.matchMedia('(min-width:1081px)').addEventListener('change', function (m) { if (m.matches) setMenu(false); });
  }

  /* belépő animáció + mérőpálca */
  var items = d.querySelectorAll('.reveal,.img-reveal,.dipstick');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        if (e.target.classList.contains('dipstick')) e.target.style.setProperty('--p', e.target.dataset.p || 1);
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); if (el.classList.contains('dipstick')) el.style.setProperty('--p', el.dataset.p || 1); });
  }

  /* nyitvatartás: mai nap + nyitva/zárva (Europe/Budapest) */
  var H = { 1: [7, 17], 2: [7, 17], 3: [7, 17], 4: [7, 17], 5: [7, 17], 6: [8, 12], 0: null };
  function budapestNow() {
    var p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Budapest', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
    var map = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { day: map[o.weekday], min: (parseInt(o.hour, 10) % 24) * 60 + parseInt(o.minute, 10) };
  }
  try {
    var n = budapestNow();
    d.querySelectorAll('[data-hours] [data-day]').forEach(function (r) {
      if (r.dataset.day.split(',').indexOf(String(n.day)) > -1) r.classList.add('today');
    });
    var span = H[n.day], open = !!span && n.min >= span[0] * 60 && n.min < span[1] * 60;
    d.querySelectorAll('[data-status]').forEach(function (s) {
      s.dataset.open = open ? 'true' : 'false';
      s.textContent = open ? 'Most nyitva, ' + span[1] + ':00-ig' : 'Most zárva';
    });
  } catch (e) { /* a statikus nyitvatartás marad */ }

  /* Google Térkép: csak kattintásra tölt be (nincs harmadik fél előzetesen) */
  d.querySelectorAll('[data-map]').forEach(function (box) {
    var btn = box.querySelector('button');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var f = d.createElement('iframe');
      f.src = box.dataset.map; f.title = 'Szakonyi Kft. — térkép, Székesfehérvár, Budai út 184.';
      f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade'; f.allowFullscreen = true;
      box.appendChild(f);
      var ph = box.querySelector('.mapload'); if (ph) ph.remove();
    });
  });
})();
