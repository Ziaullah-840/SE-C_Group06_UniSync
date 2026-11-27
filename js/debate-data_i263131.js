(function (global) {
  'use strict';

  var DEBATE_FALLBACK = Object.freeze({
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
  });

  var DEBATE_DETAILS = Object.freeze({
    societyId: 'debate',
    aboutIntro:
      'Debate Society welcomes students of all speaking backgrounds who want a supportive, low-pressure space to practise public speaking in short, friendly debates.',
    whatWeDo: Object.freeze([
      'Practise structuring clear arguments and rebuttals in short, friendly rounds.',
      'Build confidence speaking in front of a small, encouraging group.',
      'Help organise campus debate topics, timekeeping, and upcoming sessions.'
    ]),
    meetingDetails: Object.freeze({
      regularSchedule: 'Wednesdays · 3:00–3:45 pm · Student Centre Room 104',
      format: 'Short 3-minute speeches followed by open group feedback',
      skillLevel: 'All experience levels welcome — beginners encouraged'
    })
  });

  global.UniSyncDebateData = Object.freeze({
    societyId: 'debate',
    fallbackSociety: DEBATE_FALLBACK,
    details: DEBATE_DETAILS
  });
})(window);
