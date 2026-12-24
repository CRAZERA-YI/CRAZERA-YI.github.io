(function () {
  'use strict';

  /* ------------------------------------------------------------------
     1. Theme Toggle (Light / Dark) + Sync with Mermaid
  ------------------------------------------------------------------ */
  var themeToggle = document.getElementById('theme-toggle');
  function applyTheme(scheme) {
    document.documentElement.setAttribute('data-theme', scheme);
    document.body.dataset.currentColorScheme = scheme;
    try {
      localStorage.setItem('editorial-theme', scheme);
    } catch (e) {}
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  /* ------------------------------------------------------------------
     2. Mobile Menu + Tesla Transparent-Over-Hero Scroll Header
  ------------------------------------------------------------------ */
  var mobileMenuBtn = document.getElementById('mobile-menu-btn');
  var mobileNav = document.getElementById('mobile-nav');
  if (mobileMenuBtn && mobileNav) {
    mobileMenuBtn.addEventListener('click', function () {
      var isHidden = mobileNav.hasAttribute('hidden');
      if (isHidden) {
        mobileNav.removeAttribute('hidden');
        mobileMenuBtn.setAttribute('aria-expanded', 'true');
      } else {
        mobileNav.setAttribute('hidden', '');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  var siteHeader = document.getElementById('site-header');
  if (siteHeader && siteHeader.classList.contains('is-over-hero')) {
    var updateHeaderScroll = function () {
      siteHeader.classList.toggle('is-scrolled', window.scrollY > 40);
    };
    window.addEventListener('scroll', updateHeaderScroll, { passive: true });
    updateHeaderScroll();
  }

  /* ------------------------------------------------------------------
     3. Homepage Topic Showcase Tabs (Instant Panel Switch)
  ------------------------------------------------------------------ */
  var topicTabsWrap = document.getElementById('topic-tabs');
  var showcaseDesc = document.getElementById('showcase-desc');
  var showcaseAllLink = document.getElementById('showcase-all-link');

  if (topicTabsWrap) {
    var tabs = Array.prototype.slice.call(topicTabsWrap.querySelectorAll('.topic-tab'));
    var panels = Array.prototype.slice.call(document.querySelectorAll('.article-grid[role="tabpanel"]'));

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var targetId = tab.getAttribute('data-panel');
        var desc = tab.getAttribute('data-desc');
        var href = tab.getAttribute('data-link');
        var linkText = tab.getAttribute('data-link-text');

        tabs.forEach(function (t) {
          var active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });

        panels.forEach(function (p) {
          var isTarget = p.id === targetId;
          if (isTarget) {
            p.removeAttribute('hidden');
            p.classList.add('is-active');
          } else {
            p.setAttribute('hidden', '');
            p.classList.remove('is-active');
          }
        });

        if (showcaseDesc && desc) showcaseDesc.textContent = desc;
        if (showcaseAllLink && href) {
          showcaseAllLink.setAttribute('href', href);
          var span = showcaseAllLink.querySelector('span');
          if (span && linkText) span.textContent = linkText;
        }
      });
    });
  }

  /* ------------------------------------------------------------------
     4. Reading Progress Bar & Back-to-Top Button
  ------------------------------------------------------------------ */
  var progressBar = document.getElementById('reading-progress');
  var backToTop = document.getElementById('back-to-top');

  function handleScroll() {
    var scrollTop = window.scrollY || document.documentElement.scrollTop;
    if (progressBar) {
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      var pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      progressBar.style.width = pct.toFixed(1) + '%';
    }
    if (backToTop) {
      backToTop.classList.toggle('is-visible', scrollTop > 360);
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ------------------------------------------------------------------
     5. Code Block Language Header + One-Click Copy + Table Wrapper
  ------------------------------------------------------------------ */
  var articleBody = document.getElementById('article-body');
  if (articleBody) {
    // Wrap standalone tables for horizontal scroll
    var tables = Array.prototype.slice.call(articleBody.querySelectorAll('table'));
    tables.forEach(function (tbl) {
      if (tbl.closest('figure.highlight')) return;
      var wrap = document.createElement('div');
      wrap.className = 'table-wrap';
      tbl.parentNode.insertBefore(wrap, tbl);
      wrap.appendChild(tbl);
    });

    // Enhance Hexo figure.highlight code blocks
    var figures = Array.prototype.slice.call(articleBody.querySelectorAll('figure.highlight'));
    figures.forEach(function (fig) {
      var classes = Array.prototype.slice.call(fig.classList).filter(function (c) {
        return c !== 'highlight' && c !== 'plain';
      });
      var lang = classes.length ? classes[0] : 'text';
      var codeCell = fig.querySelector('.code pre');
      if (!codeCell) return;

      var header = document.createElement('div');
      header.className = 'code-header';

      var langSpan = document.createElement('span');
      langSpan.className = 'code-lang';
      langSpan.textContent = lang;

      var copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'code-copy-btn';
      copyBtn.textContent = '复制';

      copyBtn.addEventListener('click', function () {
        var lines = Array.prototype.slice.call(codeCell.querySelectorAll('.line'));
        var text = lines.length
          ? lines.map(function (l) { return l.textContent; }).join('\n')
          : codeCell.textContent;

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            copyBtn.textContent = '已复制';
            copyBtn.classList.add('is-copied');
            setTimeout(function () {
              copyBtn.textContent = '复制';
              copyBtn.classList.remove('is-copied');
            }, 1800);
          });
        }
      });

      header.appendChild(langSpan);
      header.appendChild(copyBtn);
      fig.insertBefore(header, fig.firstChild);
    });

    /* ------------------------------------------------------------------
       6. Image Lightbox
    ------------------------------------------------------------------ */
    var lightbox = document.getElementById('lightbox');
    var lightboxImg = document.getElementById('lightbox-img');
    var lightboxCaption = document.getElementById('lightbox-caption');
    var lightboxClose = document.getElementById('lightbox-close');

    function closeLightbox() {
      if (!lightbox) return;
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    if (lightbox && lightboxImg) {
      var imgs = Array.prototype.slice.call(articleBody.querySelectorAll('img'));
      imgs.forEach(function (img) {
        img.addEventListener('click', function () {
          lightboxImg.src = img.currentSrc || img.src;
          lightboxImg.alt = img.alt || '';
          if (lightboxCaption) lightboxCaption.textContent = img.alt || '';
          lightbox.classList.add('is-open');
          lightbox.setAttribute('aria-hidden', 'false');
          document.body.style.overflow = 'hidden';
        });
      });

      lightbox.addEventListener('click', function (e) {
        if (e.target === lightbox || e.target === lightboxClose) closeLightbox();
      });
      if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    }

    /* ------------------------------------------------------------------
       7. TOC Scroll-Spy
    ------------------------------------------------------------------ */
    var tocContent = document.getElementById('toc-content');
    if (tocContent) {
      var tocLinks = Array.prototype.slice.call(tocContent.querySelectorAll('.toc-link'));
      var headingPairs = [];
      tocLinks.forEach(function (link) {
        var href = link.getAttribute('href');
        if (!href || href.charAt(0) !== '#') return;
        var id = decodeURIComponent(href.slice(1));
        var target = document.getElementById(id);
        if (target) headingPairs.push({ link: link, el: target });
      });

      if (headingPairs.length) {
        var updateActiveToc = function () {
          var scrollY = window.scrollY + 110;
          var current = headingPairs[0];
          for (var i = 0; i < headingPairs.length; i++) {
            if (headingPairs[i].el.offsetTop <= scrollY) {
              current = headingPairs[i];
            } else {
              break;
            }
          }
          tocLinks.forEach(function (l) { l.classList.remove('is-active'); });
          if (current) current.link.classList.add('is-active');
        };
        window.addEventListener('scroll', updateActiveToc, { passive: true });
        updateActiveToc();
      }
    }
  }

  /* ------------------------------------------------------------------
     8. Instant Client-Side Search Modal (⌘K / Ctrl+K)
  ------------------------------------------------------------------ */
  var searchModal = document.getElementById('search-modal');
  var searchTrigger = document.getElementById('search-trigger');
  var searchBackdrop = document.getElementById('search-backdrop');
  var searchInput = document.getElementById('search-input');
  var searchResults = document.getElementById('search-results');
  var searchMeta = document.getElementById('search-meta');

  var searchIndexData = null;
  var searchLoading = false;
  var selectedIndex = -1;

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function highlightMatch(text, query) {
    var safe = escapeHtml(text);
    if (!query) return safe;
    var escapedQ = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    try {
      return safe.replace(new RegExp('(' + escapedQ + ')', 'gi'), '<mark class="search-mark">$1</mark>');
    } catch (e) {
      return safe;
    }
  }

  function loadSearchIndex(cb) {
    if (searchIndexData) {
      cb(searchIndexData);
      return;
    }
    if (searchLoading) return;
    searchLoading = true;
    if (searchMeta) searchMeta.textContent = '正在加载文章索引…';
    var url = (window.__BLOG_CONFIG__ && window.__BLOG_CONFIG__.searchIndex) || '/search-index.json';
    fetch(url)
      .then(function (r) { return r.json(); })
      .then(function (data) {
        searchIndexData = Array.isArray(data) ? data : [];
        searchLoading = false;
        cb(searchIndexData);
      })
      .catch(function () {
        searchLoading = false;
        if (searchMeta) searchMeta.textContent = '索引加载失败，请稍后重试';
      });
  }

  function renderSearchResults(query) {
    if (!searchResults || !searchIndexData) return;
    var q = query.trim().toLowerCase();
    selectedIndex = -1;

    if (!q) {
      if (searchMeta) searchMeta.textContent = '输入关键词即时检索全站 ' + searchIndexData.length + ' 篇文章';
      var recent = searchIndexData.slice(0, 6);
      searchResults.innerHTML = recent.map(function (item) {
        var catHtml = item.categories.length
          ? '<span class="search-result-cat">' + escapeHtml(item.categories[0]) + '</span>'
          : '';
        return (
          '<a class="search-result-item" href="' + escapeHtml(item.url) + '" role="option">' +
            '<div class="search-result-top">' +
              '<span class="search-result-title">' + escapeHtml(item.title) + '</span>' +
              '<span class="search-result-date">' + escapeHtml(item.date) + '</span>' +
            '</div>' +
            '<div class="search-result-tags">' + catHtml + '</div>' +
          '</a>'
        );
      }).join('');
      return;
    }

    var terms = q.split(/\s+/).filter(Boolean);
    var matches = [];

    searchIndexData.forEach(function (item) {
      var titleL = item.title.toLowerCase();
      var catL = item.categories.join(' ').toLowerCase();
      var tagL = item.tags.join(' ').toLowerCase();
      var contentL = item.content.toLowerCase();

      var score = 0;
      var matchedAll = terms.every(function (t) {
        var inTitle = titleL.indexOf(t) !== -1;
        var inCat = catL.indexOf(t) !== -1;
        var inTag = tagL.indexOf(t) !== -1;
        var inContent = contentL.indexOf(t) !== -1;
        if (inTitle) score += 10;
        if (inCat) score += 6;
        if (inTag) score += 5;
        if (inContent) score += 2;
        return inTitle || inCat || inTag || inContent;
      });

      if (matchedAll) {
        matches.push({ item: item, score: score });
      }
    });

    matches.sort(function (a, b) { return b.score - a.score; });

    if (searchMeta) {
      searchMeta.textContent = '找到 ' + matches.length + ' 篇匹配文章';
    }

    if (!matches.length) {
      searchResults.innerHTML = '<div class="search-empty">未找到与「' + escapeHtml(query) + '」相关的文章</div>';
      return;
    }

    var firstTerm = terms[0];
    searchResults.innerHTML = matches.slice(0, 20).map(function (m) {
      var item = m.item;
      var snippet = item.excerpt;
      var idx = item.content.toLowerCase().indexOf(firstTerm);
      if (idx !== -1) {
        var start = Math.max(0, idx - 36);
        var end = Math.min(item.content.length, idx + 110);
        snippet = (start > 0 ? '…' : '') + item.content.slice(start, end) + (end < item.content.length ? '…' : '');
      }
      var catHtml = item.categories.length
        ? '<span class="search-result-cat">' + highlightMatch(item.categories[0], firstTerm) + '</span>'
        : '';
      var tagHtml = item.tags.slice(0, 3).map(function (t) {
        return '<span>#' + highlightMatch(t, firstTerm) + '</span>';
      }).join('');

      return (
        '<a class="search-result-item" href="' + escapeHtml(item.url) + '" role="option">' +
          '<div class="search-result-top">' +
            '<span class="search-result-title">' + highlightMatch(item.title, firstTerm) + '</span>' +
            '<span class="search-result-date">' + escapeHtml(item.date) + '</span>' +
          '</div>' +
          '<p class="search-result-excerpt">' + highlightMatch(snippet, firstTerm) + '</p>' +
          '<div class="search-result-tags">' + catHtml + tagHtml + '</div>' +
        '</a>'
      );
    }).join('');
  }

  function openSearch() {
    if (!searchModal) return;
    searchModal.classList.add('is-open');
    searchModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    loadSearchIndex(function () {
      renderSearchResults(searchInput ? searchInput.value : '');
    });
    if (searchInput) {
      setTimeout(function () { searchInput.focus(); }, 20);
    }
  }

  function closeSearch() {
    if (!searchModal) return;
    searchModal.classList.remove('is-open');
    searchModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  if (searchTrigger) searchTrigger.addEventListener('click', openSearch);
  if (searchBackdrop) searchBackdrop.addEventListener('click', closeSearch);

  if (searchInput) {
    searchInput.addEventListener('input', function () {
      renderSearchResults(searchInput.value);
    });
  }

  document.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (searchModal && searchModal.classList.contains('is-open')) {
        closeSearch();
      } else {
        openSearch();
      }
      return;
    }

    if (e.key === 'Escape') {
      if (searchModal && searchModal.classList.contains('is-open')) closeSearch();
      var lb = document.getElementById('lightbox');
      if (lb && lb.classList.contains('is-open')) {
        lb.classList.remove('is-open');
        lb.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      }
      return;
    }

    if (searchModal && searchModal.classList.contains('is-open') && searchResults) {
      var items = Array.prototype.slice.call(searchResults.querySelectorAll('.search-result-item'));
      if (!items.length) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        selectedIndex = (selectedIndex + 1) % items.length;
        items.forEach(function (el, i) { el.classList.toggle('is-selected', i === selectedIndex); });
        items[selectedIndex].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectedIndex = (selectedIndex - 1 + items.length) % items.length;
        items.forEach(function (el, i) { el.classList.toggle('is-selected', i === selectedIndex); });
        items[selectedIndex].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter' && selectedIndex >= 0 && items[selectedIndex]) {
        e.preventDefault();
        window.location.href = items[selectedIndex].getAttribute('href');
      }
    }
  });
})();
