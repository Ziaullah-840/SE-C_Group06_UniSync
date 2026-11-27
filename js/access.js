(function (global) {
  'use strict';

  var Data = global.UniSyncData;
  var STATE_KEY = Data ? Data.STORAGE_KEYS.state : 'unisync.state.v1';
  var SESSION_KEY = Data ? Data.STORAGE_KEYS.session : 'unisync.session.v1';
  var DEMO_CODE = Data ? Data.DEMO_LOGIN_CODE : '2026';

  function normalizeEmail(email) {
    return String(email || '').trim().toLowerCase();
  }

  function sanitizeProfile(raw, fallbackEmail) {
    var source = raw && typeof raw === 'object' ? raw : {};
    var joins = source.joins && typeof source.joins === 'object' && !Array.isArray(source.joins)
      ? Object.assign({}, source.joins)
      : {};
    var rsvps = source.rsvps && typeof source.rsvps === 'object' && !Array.isArray(source.rsvps)
      ? Object.assign({}, source.rsvps)
      : {};

    return {
      name: String(source.name || '').trim(),
      studentId: String(source.studentId || '').trim(),
      email: normalizeEmail(source.email || fallbackEmail),
      joins: joins,
      rsvps: rsvps
    };
  }

  function readState() {
    var fallback = { profiles: {} };
    try {
      var raw = global.localStorage.getItem(STATE_KEY);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !parsed.profiles || typeof parsed.profiles !== 'object') {
        return fallback;
      }

      var normalizedProfiles = {};
      Object.keys(parsed.profiles).forEach(function (key) {
        var cleanEmail = normalizeEmail(key);
        if (!cleanEmail) return;
        normalizedProfiles[cleanEmail] = sanitizeProfile(parsed.profiles[key], cleanEmail);
      });

      return { profiles: normalizedProfiles };
    } catch (err) {
      return fallback;
    }
  }

  function writeState(state) {
    var payload = {
      profiles: state && state.profiles && typeof state.profiles === 'object' ? state.profiles : {}
    };
    global.localStorage.setItem(STATE_KEY, JSON.stringify(payload));
    return payload;
  }

  function getSessionEmail() {
    try {
      var raw = global.localStorage.getItem(SESSION_KEY);
      var clean = normalizeEmail(raw);
      return clean || null;
    } catch (err) {
      return null;
    }
  }

  function setSessionEmail(email) {
    var clean = normalizeEmail(email);
    if (!clean) {
      clearSession();
      return null;
    }
    global.localStorage.setItem(SESSION_KEY, clean);
    return clean;
  }

  function clearSession() {
    global.localStorage.removeItem(SESSION_KEY);
  }

  function getActiveProfile() {
    var email = getSessionEmail();
    if (!email) return null;
    var state = readState();
    return state.profiles[email] || null;
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function registerUser(input) {
    var name = String(input && input.name || '').trim();
    var studentId = String(input && input.studentId || '').trim();
    var email = normalizeEmail(input && input.email);

    if (!name) {
      return { ok: false, error: 'Please enter your full name.' };
    }
    if (!studentId) {
      return { ok: false, error: 'Please enter your student ID.' };
    }
    if (!email || !isValidEmail(email)) {
      return { ok: false, error: 'Please enter a valid university email address.' };
    }

    var state = readState();
    var existing = state.profiles[email];
    var profile = {
      name: name,
      studentId: studentId,
      email: email,
      joins: existing ? Object.assign({}, existing.joins) : {},
      rsvps: existing ? Object.assign({}, existing.rsvps) : {}
    };

    state.profiles[email] = profile;
    writeState(state);
    setSessionEmail(email);

    return { ok: true, profile: profile };
  }

  function loginUser(input) {
    var email = normalizeEmail(input && input.email);
    var code = String(input && input.code || '').trim();

    if (!email || !isValidEmail(email)) {
      return { ok: false, error: 'Please enter a valid university email address.' };
    }
    if (code !== DEMO_CODE) {
      return { ok: false, error: 'Invalid login code. The demo login code is ' + DEMO_CODE + '.' };
    }

    var state = readState();
    var profile = state.profiles[email];
    if (!profile) {
      return {
        ok: false,
        needsRegister: true,
        error: 'No account found for ' + email + '. Please register first.'
      };
    }

    setSessionEmail(email);
    return { ok: true, profile: profile };
  }

  function logoutUser() {
    clearSession();
  }

  function joinSociety(societyId, choice) {
    var email = getSessionEmail();
    if (!email) {
      return { ok: false, requiresAuth: true, error: 'Please login or register to join a society.' };
    }

    var society = Data ? Data.getSocietyById(societyId) : null;
    if (!society) {
      return { ok: false, error: 'Society not found.' };
    }

    var selectedChoice = String(choice || '').trim();
    if (!selectedChoice || society.joinChoices.indexOf(selectedChoice) === -1) {
      return { ok: false, error: 'Please choose one of the two activity options.' };
    }

    var state = readState();
    var profile = state.profiles[email];
    if (!profile) {
      return { ok: false, requiresAuth: true, error: 'Your session profile was not found. Please register again.' };
    }

    profile.joins[societyId] = selectedChoice;
    writeState(state);
    return { ok: true, profile: profile, choice: selectedChoice };
  }

  function leaveSociety(societyId) {
    var email = getSessionEmail();
    if (!email) {
      return { ok: false, requiresAuth: true, error: 'Please login first.' };
    }

    var state = readState();
    var profile = state.profiles[email];
    if (!profile) {
      return { ok: false, requiresAuth: true, error: 'Profile not found.' };
    }

    delete profile.joins[societyId];
    writeState(state);
    return { ok: true, profile: profile };
  }

  function getEventStats(eventId) {
    var event = Data ? Data.getEventById(eventId) : null;
    var capacity = event ? Number(event.capacity) : 0;
    var state = readState();
    var activeEmail = getSessionEmail();
    var rsvpCount = 0;
    var userRsvped = false;

    Object.keys(state.profiles).forEach(function (emailKey) {
      var prof = state.profiles[emailKey];
      if (prof && prof.rsvps && prof.rsvps[eventId]) {
        rsvpCount += 1;
        if (activeEmail && emailKey === activeEmail) {
          userRsvped = true;
        }
      }
    });

    var remaining = Math.max(0, capacity - rsvpCount);
    return {
      eventId: eventId,
      capacity: capacity,
      rsvpCount: rsvpCount,
      remaining: remaining,
      isFull: remaining === 0,
      userRsvped: userRsvped
    };
  }

  function toggleRsvp(eventId) {
    var email = getSessionEmail();
    if (!email) {
      return { ok: false, requiresAuth: true, error: 'Please login or register to RSVP for events.' };
    }

    var event = Data ? Data.getEventById(eventId) : null;
    if (!event) {
      return { ok: false, error: 'Event not found.' };
    }

    var state = readState();
    var profile = state.profiles[email];
    if (!profile) {
      return { ok: false, requiresAuth: true, error: 'Your session profile was not found. Please register again.' };
    }

    if (profile.rsvps[eventId]) {
      delete profile.rsvps[eventId];
      writeState(state);
      return { ok: true, rsvped: false, stats: getEventStats(eventId) };
    }

    var stats = getEventStats(eventId);
    if (stats.remaining <= 0) {
      return { ok: false, error: 'This event is currently full (0 spots remaining).', stats: stats };
    }

    profile.rsvps[eventId] = true;
    writeState(state);
    return { ok: true, rsvped: true, stats: getEventStats(eventId) };
  }

  global.UniSyncAccess = Object.freeze({
    STATE_KEY: STATE_KEY,
    SESSION_KEY: SESSION_KEY,
    DEMO_LOGIN_CODE: DEMO_CODE,
    normalizeEmail: normalizeEmail,
    readState: readState,
    writeState: writeState,
    getSessionEmail: getSessionEmail,
    setSessionEmail: setSessionEmail,
    clearSession: clearSession,
    getActiveProfile: getActiveProfile,
    registerUser: registerUser,
    loginUser: loginUser,
    logoutUser: logoutUser,
    joinSociety: joinSociety,
    leaveSociety: leaveSociety,
    getEventStats: getEventStats,
    toggleRsvp: toggleRsvp
  });
})(window);
