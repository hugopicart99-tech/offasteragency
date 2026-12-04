/* Aster — consentement cookies + Google Analytics 4 (chargé uniquement après accord) */
(function () {
  'use strict';
  var GA_ID = 'G-0R1HCSYG93';
  var KEY = 'aster_consent';
  var MAX_AGE = 1000 * 60 * 60 * 24 * 182; // le choix est redemandé après 6 mois
  var d = document;
  var lang = (d.documentElement.lang || 'en').slice(0, 2) === 'fr' ? 'fr' : 'en';
  var T = {
    fr: {
      txt: 'Nous utilisons Google Analytics pour mesurer l’audience du site, uniquement avec votre accord.',
      more: 'En savoir plus', href: '/fr/cookies', ok: 'Accepter', no: 'Refuser'
    },
    en: {
      txt: 'We use Google Analytics to measure site traffic, only with your consent.',
      more: 'Learn more', href: '/cookies', ok: 'Accept', no: 'Decline'
    }
  }[lang];

  function read() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (v && v.t && Date.now() - v.t < MAX_AGE) return v.c;
    } catch (e) {}
    return null;
  }
  function save(c) {
    try { localStorage.setItem(KEY, JSON.stringify({ c: c, t: Date.now() })); } catch (e) {}
  }

  var loaded = false;
  function loadGA() {
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID);
    var s = d.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    d.head.appendChild(s);
  }

  function clearGA() {
    // supprime les cookies _ga éventuels après un retrait du consentement
    d.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (n.indexOf('_ga') === 0) {
        var host = location.hostname.replace(/^www\./, '');
        d.cookie = n + '=; Max-Age=0; path=/';
        d.cookie = n + '=; Max-Age=0; path=/; domain=.' + host;
      }
    });
  }

  var bar;
  function close() { if (bar) { bar.remove(); bar = null; } }
  function show() {
    if (bar) return;
    bar = d.createElement('div');
    bar.className = 'ck';
    bar.setAttribute('role', 'dialog');
    bar.setAttribute('aria-live', 'polite');
    bar.setAttribute('aria-label', 'Cookies');
    bar.innerHTML = '<p>' + T.txt + ' <a href="' + T.href + '">' + T.more + '</a></p>' +
      '<div class="ck-b"><button type="button" class="ck-no">' + T.no + '</button>' +
      '<button type="button" class="ck-ok">' + T.ok + '</button></div>';
    bar.querySelector('.ck-ok').addEventListener('click', function () { save('granted'); close(); loadGA(); });
    bar.querySelector('.ck-no').addEventListener('click', function () {
      var was = loaded; save('denied'); close(); clearGA(); if (was) location.reload();
    });
    d.body.appendChild(bar);
  }

  function init() {
    var c = read();
    if (c === 'granted') loadGA();
    else if (c !== 'denied') show();
    // liens « Gérer les cookies » : rouvrent le bandeau
    d.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('[data-consent-open]');
      if (a) { e.preventDefault(); show(); }
    });
    // conversion : envoi d'un formulaire (brief ou candidature)
    d.addEventListener('submit', function (e) {
      var f = e.target;
      if (loaded && window.gtag && f && f.matches && f.matches('form.brief')) {
        window.gtag('event', 'generate_lead', { form_name: f.getAttribute('name') || 'brief', transport_type: 'beacon' });
      }
    }, true);
  }

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init); else init();
})();
