(function (global) {
  'use strict';

  var STORAGE_KEYS = Object.freeze({
    state: 'unisync.state.v1',
    session: 'unisync.session.v1'
  });

  var THEME = Object.freeze({
    primary: '#214C72',
    band: '#EEF3F7',
    background: '#FAFAFA',
    card: '#FFFFFF',
    border: '#BEBEBE'
  });

  var DEMO_LOGIN_CODE = '2026';

  var SOCIETIES = Object.freeze([
    Object.freeze({
      id: 'computing',
      name: 'Computing Society',
      description: 'Learn basic coding and work on small projects together.',
      joinChoices: Object.freeze(['Learn to code', 'Try a small project']),
      event: Object.freeze({
        id: 'code-together',
        societyId: 'computing',
        societyName: 'Computing Society',
        title: 'Code Together',
        date: 'Tue 1 Dec 2026',
        time: '4:00–5:00 pm',
        location: 'North Hall Lab 2',
        capacity: 3,
        note: 'Bring a laptop if you have one.'
      })
    }),
    Object.freeze({
      id: 'debate',
      name: 'Debate Society',
      description: 'Practise public speaking in short, friendly debates.',
      joinChoices: Object.freeze(['Practise speaking', 'Help with events']),
      event: Object.freeze({
        id: 'first-debate-practice',
        societyId: 'debate',
        societyName: 'Debate Society',
        title: 'First Debate Practice',
        date: 'Wed 2 Dec 2026',
        time: '3:00–3:45 pm',
        location: 'Student Centre Room 104',
        capacity: 0,
        note: 'Bring a notebook.'
      })
    }),
    Object.freeze({
      id: 'photography',
      name: 'Photography Society',
      description: 'Take photos together and learn simple photography tips.',
      joinChoices: Object.freeze(['Join photo walks', 'Learn editing']),
      event: Object.freeze({
        id: 'campus-photo-walk',
        societyId: 'photography',
        societyName: 'Photography Society',
        title: 'Campus Photo Walk',
        date: 'Thu 3 Dec 2026',
        time: '4:00–5:30 pm',
        location: 'Main Courtyard',
        capacity: 8,
        note: 'Bring a phone or camera.'
      })
    }),
    Object.freeze({
      id: 'green-campus',
      name: 'Green Campus Society',
      description: 'Volunteer on campus clean-ups and help with the garden.',
      joinChoices: Object.freeze(['Help in the garden', 'Join clean-ups']),
      event: Object.freeze({
        id: 'garden-morning',
        societyId: 'green-campus',
        societyName: 'Green Campus Society',
        title: 'Garden Morning',
        date: 'Sat 5 Dec 2026',
        time: '10:00–11:00 am',
        location: 'Campus Garden',
        capacity: 12,
        note: 'Bring a water bottle.'
      })
    })
  ]);

  function getSocieties() {
    return SOCIETIES;
  }

  function getSocietyById(societyId) {
    return SOCIETIES.find(function (society) {
      return society.id === societyId;
    }) || null;
  }

  function getEvents() {
    return SOCIETIES.map(function (society) {
      return society.event;
    });
  }

  function getEventById(eventId) {
    for (var i = 0; i < SOCIETIES.length; i += 1) {
      if (SOCIETIES[i].event.id === eventId) {
        return SOCIETIES[i].event;
      }
    }
    return null;
  }

  global.UniSyncData = Object.freeze({
    STORAGE_KEYS: STORAGE_KEYS,
    THEME: THEME,
    DEMO_LOGIN_CODE: DEMO_LOGIN_CODE,
    societies: SOCIETIES,
    getSocieties: getSocieties,
    getSocietyById: getSocietyById,
    getEvents: getEvents,
    getEventById: getEventById
  });
})(window);
