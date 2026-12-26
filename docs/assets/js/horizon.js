(function () {
  'use strict';

  /** Replace ⭐️ N/10 with a colored badge in h2, h3, and li elements */
  function processScoreBadges() {
    var scoreRe = /⭐️\s*(\d+(?:\.\d+)?)\/10/;
    var targets = document.querySelectorAll('.main-content h2, .main-content h3, .main-content li');
    targets.forEach(function (el) {
      var m = el.innerHTML.match(scoreRe);
      if (!m) return;
      var score = parseFloat(m[1]);
      var tier;
      if (score >= 9) tier = 'high';
      else if (score >= 7) tier = 'good';
      else if (score >= 5) tier = 'mid';
      else tier = 'low';
      el.innerHTML = el.innerHTML.replace(
        scoreRe,
        '<span class="score-badge" data-tier="' + tier + '">' + m[1] + '</span>'
      );
    });
  }

  /** Add semantic classes to tag lines, source lines, and background paragraphs */
  function markSemanticElements() {
    var paragraphs = document.querySelectorAll('.main-content p');
    paragraphs.forEach(function (p) {
      var text = p.textContent.trim();

      // Tag line: starts with Tags, 标签, الوسوم or 태그 (bold prefix rendered by Markdown)
      if (/^(Tags|标签|الوسوم|태그)\s*:/.test(text)) {
        p.classList.add('tag-line');
        return;
      }

      // Source line: pattern like "source · site · date"
      if (/^(rss|reddit|github|hackernews|hn|telegram)\s*·/i.test(text)) {
        p.classList.add('source-line');
        return;
      }
    });
  }

  var LANGUAGE_NAMES = { ko: '한국어', en: 'EN', zh: '中文', ru: 'RU', ar: 'العربية' };

  /** Offer the languages this page exists in: home page sections, or a digest's translations */
  function setupLanguageToggle() {
    var sections = {};
    var links = {};
    document.querySelectorAll('.lang-section').forEach(function (el) {
      sections[el.id.replace('lang-', '')] = el;
    });
    document.querySelectorAll('link[rel="alternate"][hreflang]').forEach(function (el) {
      links[el.hreflang] = el.href;
    });

    var isHome = Object.keys(sections).length > 0;
    var languages = Object.keys(isHome ? sections : links);
    if (languages.length < 2) return;
    // Keep the button order stable: neighbouring posts can come in any order.
    var order = Object.keys(LANGUAGE_NAMES);
    function rank(lang) { return order.indexOf(lang) < 0 ? order.length : order.indexOf(lang); }
    languages.sort(function (a, b) { return rank(a) - rank(b); });

    var toggle = document.createElement('div');
    toggle.className = 'lang-toggle';
    var buttons = {};
    languages.forEach(function (lang) {
      var button = document.createElement('button');
      button.type = 'button';
      button.textContent = LANGUAGE_NAMES[lang] || lang.toUpperCase();
      button.addEventListener('click', function () {
        try { localStorage.setItem('horizon-lang', lang); } catch (e) { /* noop */ }
        if (isHome) show(lang);
        else if (links[lang] !== window.location.href) window.location.href = links[lang];
      });
      buttons[lang] = button;
      toggle.appendChild(button);
    });
    document.body.insertBefore(toggle, document.body.firstChild);

    function show(current) {
      languages.forEach(function (lang) {
        buttons[lang].classList.toggle('active', lang === current);
        if (isHome) sections[lang].classList.toggle('hidden', lang !== current);
      });
    }

    if (isHome) {
      var saved = null;
      try { saved = localStorage.getItem('horizon-lang'); } catch (e) { /* noop */ }
      show(sections[saved] ? saved : languages[0]);
    } else {
      // The first alternate link is always the page itself.
      show(document.querySelector('link[rel="alternate"][hreflang]').hreflang);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    processScoreBadges();
    markSemanticElements();
    setupLanguageToggle();
  });
})();
