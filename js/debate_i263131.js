(function (global) {
  'use strict';

  var Data = global.UniSyncData;
  var Access = global.UniSyncAccess;
  var Site = global.UniSyncSite;
  var DebateData = global.UniSyncDebateData;

  function escapeHtml(value) {
    if (Site && typeof Site.escapeHtml === 'function') {
      return Site.escapeHtml(value);
    }
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getSociety() {
    var fromShared = Data && typeof Data.getSocietyById === 'function'
      ? Data.getSocietyById('debate')
      : null;
    if (fromShared) return fromShared;
    return DebateData ? DebateData.fallbackSociety : null;
  }

  function syncHeaderActiveNav() {
    var navLinks = document.querySelectorAll('#site-header .nav-list .nav-link');
    navLinks.forEach(function (link) {
      var label = (link.textContent || '').trim().toLowerCase();
      var isSocieties = label === 'societies';
      link.classList.toggle('is-active', isSocieties);
      if (isSocieties) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function getEventStatsSafe(eventObj) {
    if (Access && eventObj && typeof Access.getEventStats === 'function') {
      return Access.getEventStats(eventObj.id);
    }
    var capacity = eventObj ? Number(eventObj.capacity) || 0 : 0;
    return {
      eventId: eventObj ? eventObj.id : 'first-debate-practice',
      capacity: capacity,
      rsvpCount: 0,
      remaining: capacity,
      isFull: capacity === 0,
      userRsvped: false
    };
  }

  function applyStatusBadge(badgeEl, stats, joinedChoice) {
    if (!badgeEl) return;
    if (joinedChoice) {
      badgeEl.className = 'badge badge-joined';
      badgeEl.textContent = 'Joined: ' + joinedChoice;
    } else if (stats.isFull) {
      badgeEl.className = 'badge badge-full';
      badgeEl.textContent = 'Full · 0 / ' + stats.capacity + ' spots';
    } else {
      badgeEl.className = 'badge badge-open';
      badgeEl.textContent = stats.remaining + ' / ' + stats.capacity + ' spots left';
    }
  }

  function syncAboutPage() {
    var society = getSociety();
    if (!society) return;

    var details = DebateData ? DebateData.details : null;
    var titleEl = document.getElementById('society-title');
    var descEl = document.getElementById('society-description');
    var introEl = document.getElementById('society-about-intro');
    var listEl = document.getElementById('what-we-do-list');
    var choicesEl = document.getElementById('society-choices');
    var meetingTitleEl = document.getElementById('meeting-title');
    var meetingScheduleEl = document.getElementById('meeting-schedule');
    var meetingFormatEl = document.getElementById('meeting-format');
    var meetingNoteEl = document.getElementById('meeting-note');
    var meetingSpotsEl = document.getElementById('meeting-spots');
    var statusBadgeEl = document.getElementById('society-status-badge');

    if (titleEl) titleEl.textContent = society.name;
    if (descEl) descEl.textContent = society.description;
    if (introEl && details) introEl.textContent = details.aboutIntro;

    if (listEl && details && Array.isArray(details.whatWeDo)) {
      listEl.innerHTML = details.whatWeDo.map(function (item) {
        return '<li>' + escapeHtml(item) + '</li>';
      }).join('');
    }

    if (choicesEl && Array.isArray(society.joinChoices)) {
      choicesEl.innerHTML = society.joinChoices.map(function (choice) {
        return '<span class="choice-chip">' + escapeHtml(choice) + '</span>';
      }).join('');
    }

    if (society.event) {
      if (meetingTitleEl) meetingTitleEl.textContent = society.event.title;
      if (meetingScheduleEl) {
        meetingScheduleEl.textContent =
          society.event.date + ' · ' + society.event.time + ' · ' + society.event.location;
      }
      if (meetingNoteEl) meetingNoteEl.textContent = society.event.note;
    }

    if (meetingFormatEl && details && details.meetingDetails) {
      meetingFormatEl.textContent = details.meetingDetails.format;
    }

    var stats = getEventStatsSafe(society.event);
    var profile = Access ? Access.getActiveProfile() : null;
    var joinedChoice = profile && profile.joins ? profile.joins[society.id] : '';

    if (meetingSpotsEl) {
      meetingSpotsEl.textContent = stats.isFull
        ? 'Full (' + stats.remaining + ' of ' + stats.capacity + ' spots remaining)'
        : stats.remaining + ' of ' + stats.capacity + ' spots remaining';
    }

    applyStatusBadge(statusBadgeEl, stats, joinedChoice);
  }

  function initMeetingToggle() {
    var toggleBtn = document.getElementById('next-meeting-toggle');
    var panel = document.getElementById('next-meeting-panel');
    var stateText = document.getElementById('next-meeting-state-text');
    if (!toggleBtn || !panel || toggleBtn.dataset.bound === 'true') return;

    toggleBtn.dataset.bound = 'true';

    function setExpanded(expanded) {
      toggleBtn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
      panel.hidden = !expanded;
      if (stateText) {
        stateText.textContent = expanded ? 'Hide details' : 'Show details';
      }
    }

    toggleBtn.addEventListener('click', function () {
      var isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
      setExpanded(!isExpanded);
    });

    panel.addEventListener('keydown', function (evt) {
      if (evt.key === 'Escape') {
        setExpanded(false);
        toggleBtn.focus();
      }
    });
  }

  function initPage() {
    syncHeaderActiveNav();
    syncAboutPage();
    initMeetingToggle();
  }

  global.onUniSyncSessionChange = function () {
    syncHeaderActiveNav();
    syncAboutPage();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPage);
  } else {
    initPage();
  }
})(window);
