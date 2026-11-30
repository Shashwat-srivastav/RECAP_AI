/**
 * A fictional, prompt-compliant AI reply used by "Try with sample data", so
 * people can see the finished carousel before doing the copy/paste round trip.
 */
export const SAMPLE_RECAP_JSON = JSON.stringify({
  oneLineSummary: 'Small steps, one big leap',
  yearOverview: 'A year of learning to ship instead of plan. Side projects turned into a real launch, and a new job followed.',
  quote: 'Done and shared beats perfect and hidden.',
  evolution: {
    from: 'A tutorial collector with ten unfinished projects and a lot of self-doubt.',
    to: 'A builder who ships small things every week and asks for feedback early.',
  },
  mindsetEvolution: 'From waiting to feel ready to starting before I felt ready, and learning on the way.',
  coreThemes: ['Shipping over planning', 'Learning in public', 'Health as a habit', 'Saying no more often'],
  biggestWins: [
    'Launched my first app, 1,200 people tried it',
    'Landed a new role as a frontend developer',
    'Gave my first meetup talk',
    'Ran a 10K without stopping',
  ],
  biggestStruggles: [
    'Burnout in spring, learned to rest on purpose',
    'Lots of rejections before the offer came',
    'Hard to stay consistent with writing',
  ],
  skillsGained: ['TypeScript', 'Public speaking', 'Product thinking', 'Running a weekly routine'],
  stats: [
    { name: 'Ambition', value: 84 },
    { name: 'Resilience', value: 80 },
    { name: 'Creativity', value: 76 },
    { name: 'Discipline', value: 68 },
    { name: 'Social', value: 63 },
    { name: 'Energy', value: 72 },
  ],
  timeline: [
    { period: 'Jan - Mar', title: 'Clearing the backlog', points: ['Picked one project and dropped the rest', 'Started a 5 a.m. study block'] },
    { period: 'Apr - Jun', title: 'The wobble', points: ['Burned out and took two weeks off', 'Came back with a lighter routine'] },
    { period: 'Jul - Sep', title: 'Launch season', points: ['Shipped the app to real users', 'First meetup talk'] },
    { period: 'Oct - Dec', title: 'New chapter', points: ['Started the new job', 'Ran my first 10K'] },
  ],
  swot: {
    strengths: ['Finishes what I start now', 'Learns fast from feedback', 'Calm under deadlines'],
    weaknesses: ['Still overplans big projects', 'Learning to delegate', 'Writing consistency'],
  },
}, null, 2);
