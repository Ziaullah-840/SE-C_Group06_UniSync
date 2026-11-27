(function (global) {
  'use strict';

  var Data = global.UniSyncData;
  var Access = global.UniSyncAccess;

  function getBasePath() {
    var bodyBase = global.document && global.document.body
      ? global.document.body.getAttribute('data-base')
      : null;
    if (bodyBase === '.' || bodyBase === '..') {
      return bodyBase + '/';
    }
    var path = global.location ? global.location.pathname : '';
    if (/\/pages\/[^/]*$/i.test(path)) {
      return '../';
    }
    return './';
  }

  function resolvePath(fromRoot) {
    var clean = String(fromRoot || '').replace(/^\.?\//, '');
    return getBasePath() + clean;
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getLogoSvg(className) {
    var cls = className ? ' class="' + escapeHtml(className) + '"' : '';
    return (
      '<svg' + cls + ' viewBox="0 0 32 32" fill="none" aria-hidden="true">' +
      '<path d="M16 5L3 11.5L16 18L29 11.5L16 5Z" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M8 14.2V21.5C8 23.6 11.6 25.5 16 25.5C20.4 25.5 24 23.6 24 21.5V14.2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M27.5 12.5V21" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>' +
      '</svg>'
    );
  }

  function getCommunityIllustrationSvg() {
    return (
      '<svg viewBox="0 0 260 220" fill="none" aria-hidden="true">' +
      '<path d="M44 58L34 45M58 50L55 34M34 72L20 68" stroke="#214C72" stroke-width="2.5" stroke-linecap="round"/>' +
      '<circle cx="72" cy="86" r="18" fill="#FFFFFF" stroke="#214C72" stroke-width="2.5"/>' +
      '<path d="M40 165C40 137 53 120 72 120C91 120 104 137 104 165" fill="#FFFFFF" stroke="#214C72" stroke-width="2.5" stroke-linecap="round"/>' +
      '<circle cx="188" cy="86" r="18" fill="#FFFFFF" stroke="#214C72" stroke-width="2.5"/>' +
      '<path d="M156 165C156 137 169 120 188 120C207 120 220 137 220 165" fill="#FFFFFF" stroke="#214C72" stroke-width="2.5" stroke-linecap="round"/>' +
      '<circle cx="130" cy="74" r="22" fill="#FFFFFF" stroke="#214C72" stroke-width="2.75"/>' +
      '<path d="M90 172C90 136 107 115 130 115C153 115 170 136 170 172" fill="#EEF3F7" stroke="#214C72" stroke-width="2.75" stroke-linecap="round"/>' +
      '<line x1="26" y1="173" x2="234" y2="173" stroke="#BEBEBE" stroke-width="2" stroke-linecap="round"/>' +
      '</svg>'
    );
  }

  function getNavigationContract() {
    var overrides = global.UNISYNC_ROUTES && typeof global.UNISYNC_ROUTES === 'object'
      ? global.UNISYNC_ROUTES
      : {};

    return {
      home: resolvePath(overrides.home || 'index.html'),
      societies: resolvePath(overrides.societies || 'index.html#societies'),
      events: resolvePath(overrides.events || 'index.html?view=events'),
      howToJoin: resolvePath(overrides.howToJoin || 'index.html#how-to-join'),
      login: resolvePath(overrides.login || 'pages/login.html'),
      register: resolvePath(overrides.register || 'pages/register.html'),
      societyAbout: function (societyId) {
        if (typeof overrides.societyAbout === 'function') {
          return resolvePath(overrides.societyAbout(societyId));
        }
        return resolvePath('index.html?view=about&society=' + encodeURIComponent(societyId));
      },
      societyEvents: function (societyId) {
        if (typeof overrides.societyEvents === 'function') {
          return resolvePath(overrides.societyEvents(societyId));
        }
        return resolvePath('index.html?view=events&society=' + encodeURIComponent(societyId));
      },
      societyJoin: function (societyId) {
        if (typeof overrides.societyJoin === 'function') {
          return resolvePath(overrides.societyJoin(societyId));
        }
        return resolvePath('index.html?view=join&society=' + encodeURIComponent(societyId));
      }
    };
  }

  function getCurrentNavKey() {
    var pathname = (global.location && global.location.pathname || '').toLowerCase();
    var params = new URLSearchParams(global.location ? global.location.search : '');
    var view = (params.get('view') || '').toLowerCase();

    if (/\/login\.html$/i.test(pathname)) return 'login';
    if (/\/register\.html$/i.test(pathname)) return 'register';
    if (/\/events\.html$/i.test(pathname) || view === 'events') return 'events';
    if (/\/join\.html$/i.test(pathname) || view === 'join') return 'join';
    if (/\/about\.html$/i.test(pathname) || view === 'about') return 'about';
    if (/\/societies\.html$/i.test(pathname)) return 'societies';
    return 'home';
  }

  function navLinkHtml(label, href, isActive) {
    var cls = 'nav-link' + (isActive ? ' is-active' : '');
    var currentAttr = isActive ? ' aria-current="page"' : '';
    return '<a class="' + cls + '" href="' + escapeHtml(href) + '"' + currentAttr + '>' + escapeHtml(label) + '</a>';
  }

  function renderHeader(targetEl) {
    if (!targetEl) return;
    var routes = getNavigationContract();
    var activeKey = getCurrentNavKey();
    var profile = Access ? Access.getActiveProfile() : null;

    var accountHtml = '';
    if (profile) {
      var displayName = profile.name || profile.email;
      accountHtml =
        '<span class="session-pill" title="' + escapeHtml(profile.email) + '">Signed in as <strong>' + escapeHtml(displayName) + '</strong></span>' +
        '<button type="button" class="btn btn-secondary btn-sm" id="header-logout-btn">Log out</button>';
    } else {
      accountHtml =
        navLinkHtml('Login', routes.login, activeKey === 'login') +
        navLinkHtml('Register', routes.register, activeKey === 'register');
    }

    targetEl.className = 'site-header';
    targetEl.innerHTML =
      '<div class="container header-inner">' +
        '<a class="brand-link" href="' + escapeHtml(routes.home) + '">' +
          getLogoSvg('brand-logo') +
          '<span>UniSync</span>' +
        '</a>' +
        '<button type="button" class="nav-toggle" id="nav-toggle" aria-expanded="false" aria-controls="site-nav">' +
          '<span>Menu</span>' +
        '</button>' +
        '<nav class="site-nav" id="site-nav" aria-label="Primary navigation">' +
          '<ul class="nav-list">' +
            '<li>' + navLinkHtml('Home', routes.home, activeKey === 'home') + '</li>' +
            '<li>' + navLinkHtml('Societies', routes.societies, activeKey === 'societies' || activeKey === 'about') + '</li>' +
            '<li>' + navLinkHtml('Events', routes.events, activeKey === 'events') + '</li>' +
            '<li>' + navLinkHtml('Join', routes.howToJoin, activeKey === 'join') + '</li>' +
          '</ul>' +
          '<div class="nav-account">' +
            accountHtml +
          '</div>' +
        '</nav>' +
      '</div>';

    var toggleBtn = targetEl.querySelector('#nav-toggle');
    var navPanel = targetEl.querySelector('#site-nav');
    if (toggleBtn && navPanel) {
      toggleBtn.addEventListener('click', function () {
        var expanded = toggleBtn.getAttribute('aria-expanded') === 'true';
        toggleBtn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
        navPanel.classList.toggle('is-open', !expanded);
      });

      navPanel.addEventListener('click', function (evt) {
        if (evt.target && evt.target.tagName === 'A' && navPanel.classList.contains('is-open')) {
          toggleBtn.setAttribute('aria-expanded', 'false');
          navPanel.classList.remove('is-open');
        }
      });
    }

    var logoutBtn = targetEl.querySelector('#header-logout-btn');
    if (logoutBtn && Access) {
      logoutBtn.addEventListener('click', function () {
        Access.logoutUser();
        renderHeader(targetEl);
        var footerEl = global.document.getElementById('site-footer');
        if (footerEl) renderFooter(footerEl);
        if (typeof global.onUniSyncSessionChange === 'function') {
          global.onUniSyncSessionChange(null);
        }
      });
    }
  }

  function renderFooter(targetEl) {
    if (!targetEl) return;
    var routes = getNavigationContract();
    var profile = Access ? Access.getActiveProfile() : null;

    var accountLinks = profile
      ? '<li><span class="footer-tagline">Signed in: ' + escapeHtml(profile.email) + '</span></li>' +
        '<li><a href="' + escapeHtml(routes.events) + '">My Events</a></li>'
      : '<li><a href="' + escapeHtml(routes.login) + '">Login</a></li>' +
        '<li><a href="' + escapeHtml(routes.register) + '">Register</a></li>';

    targetEl.className = 'site-footer';
    targetEl.innerHTML =
      '<div class="container footer-grid">' +
        '<div class="footer-brand">' +
          '<a class="brand-link" href="' + escapeHtml(routes.home) + '">' +
            getLogoSvg('brand-logo') +
            '<span>UniSync</span>' +
          '</a>' +
          '<p class="footer-tagline">Find a student society</p>' +
        '</div>' +
        '<div>' +
          '<h2 class="footer-heading">Explore</h2>' +
          '<ul class="footer-links">' +
            '<li><a href="' + escapeHtml(routes.home) + '">Home</a></li>' +
            '<li><a href="' + escapeHtml(routes.societies) + '">Societies</a></li>' +
            '<li><a href="' + escapeHtml(routes.events) + '">Events</a></li>' +
            '<li><a href="' + escapeHtml(routes.howToJoin) + '">How do I join?</a></li>' +
          '</ul>' +
        '</div>' +
        '<div>' +
          '<h2 class="footer-heading">Account</h2>' +
          '<ul class="footer-links">' +
            accountLinks +
          '</ul>' +
        '</div>' +
      '</div>';
  }

  function renderAboutEventsJoinNav(societyId, activeTab) {
    var routes = getNavigationContract();
    var tabs = [
      { key: 'about', label: 'About', href: routes.societyAbout(societyId) },
      { key: 'events', label: 'Events', href: routes.societyEvents(societyId) },
      { key: 'join', label: 'Join', href: routes.societyJoin(societyId) }
    ];

    return (
      '<nav class="subnav" aria-label="Society navigation">' +
        tabs.map(function (tab) {
          var isActive = tab.key === activeTab;
          return (
            '<a class="subnav-link' + (isActive ? ' is-active' : '') + '" href="' + escapeHtml(tab.href) + '"' +
            (isActive ? ' aria-current="page"' : '') + '>' + escapeHtml(tab.label) + '</a>'
          );
        }).join('') +
      '</nav>'
    );
  }

  function initShell() {
    var headerEl = global.document.getElementById('site-header');
    var footerEl = global.document.getElementById('site-footer');
    if (headerEl) renderHeader(headerEl);
    if (footerEl) renderFooter(footerEl);
  }

  global.UniSyncSite = Object.freeze({
    getBasePath: getBasePath,
    resolvePath: resolvePath,
    escapeHtml: escapeHtml,
    getLogoSvg: getLogoSvg,
    getCommunityIllustrationSvg: getCommunityIllustrationSvg,
    getNavigationContract: getNavigationContract,
    getCurrentNavKey: getCurrentNavKey,
    renderHeader: renderHeader,
    renderFooter: renderFooter,
    renderAboutEventsJoinNav: renderAboutEventsJoinNav,
    initShell: initShell
  });

  if (global.document.readyState === 'loading') {
    global.document.addEventListener('DOMContentLoaded', initShell);
  } else {
    initShell();
  }
})(window);
