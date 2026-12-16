// The QA Daily bookshelf: a hand-picked list of books on testing.
//
// To add a book, append an entry to BOOKS. `url` (optional) is its exact
// store page; without it the link searches the store for the title. `shelves` decides which tabs it
// shows under (ids from SHELVES), `cover` is the colour of its drawn cover
// (we draw covers rather than copy publishers' artwork), and `featured`
// puts it in the "Staff picks" row at the top of the page.

export const SHELVES = [
  { id: 'all', label: 'All books' },
  { id: 'indian', label: 'Indian authors' },
  { id: 'foundations', label: 'Foundations' },
  { id: 'automation', label: 'Test automation' },
  { id: 'agile', label: 'Agile & quality culture' },
  { id: 'developer', label: 'Unit testing & TDD' },
  { id: 'performance', label: 'Performance & reliability' },
];

export const LEVELS = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' };

export const BOOKS = [
  // ---- Indian authors ----
  {
    id: 'web-automation-testing-using-playwright',
    title: 'Web Automation Testing Using Playwright',
    subtitle: 'End-to-end, API, accessibility, and visual testing using Playwright',
    authors: ['Kailash Pathak'],
    publisher: 'BPB Publications',
    year: 2025,
    shelves: ['indian', 'automation'],
    level: 'intermediate',
    tools: ['Playwright'],
    cover: '#2E7D4F',
    featured: true,
    blurb:
      'A hands-on Playwright guide: page objects, API checks, accessibility and visual testing, BDD with Cucumber, and running suites in CI.',
  },
  {
    id: 'web-automation-with-playwright-and-python',
    title: 'Web Automation with Playwright and Python using AI and MCP',
    subtitle: 'Playwright and Python with AI for end-to-end, API, visual, and accessibility testing',
    authors: ['Kailash Pathak'],
    publisher: 'BPB Publications',
    year: 2026,
    shelves: ['indian', 'automation'],
    level: 'intermediate',
    tools: ['Playwright', 'Python'],
    cover: '#0F766E',
    featured: true,
    blurb:
      'Playwright with Python, plus AI and MCP: end-to-end, API, visual and accessibility tests for the new wave of AI-assisted automation.',
  },
  {
    id: 'mastering-ai-test-automation-testrigor-claude-code',
    title: 'Mastering AI Test Automation with testRigor and Claude Code',
    subtitle: 'End-to-end AI-assisted test automation for UI, API, mobile, mainframe and native desktop',
    authors: ['Kailash Pathak', 'Artem Golubev'],
    publisher: 'BPB Publications',
    year: 2026,
    shelves: ['indian', 'automation'],
    level: 'intermediate',
    tools: ['testRigor', 'Claude Code', 'MCP'],
    url: 'https://www.amazon.in/dp/8167086798',
    cover: '#4338CA',
    featured: true,
    blurb:
      'No-code, AI-powered testing with testRigor, plus Claude Code and MCP for creating and maintaining tests, run on cloud grids like BrowserStack and LambdaTest.',
  },
  {
    id: 'full-stack-testing',
    title: 'Full Stack Testing',
    subtitle: 'A Practical Guide for Delivering High Quality Software',
    authors: ['Gayathri Mohan'],
    publisher: "O'Reilly",
    year: 2022,
    shelves: ['indian', 'automation', 'agile'],
    level: 'intermediate',
    cover: '#7A3E9D',
    featured: true,
    blurb:
      'Ten kinds of testing in one book (UI, API, performance, security, accessibility and more) with the tools and team habits to ship with confidence.',
  },
  {
    id: 'buddha-in-testing',
    title: 'Buddha in Testing',
    subtitle: 'Finding Peace in Chaos',
    authors: ['Pradeep Soundararajan'],
    year: 2020,
    shelves: ['indian', 'foundations'],
    level: 'beginner',
    cover: '#C2722B',
    blurb:
      'Reflections from one of India’s best-known testers on calm, curious and thoughtful testing when projects get messy.',
  },
  {
    id: 'software-testing-principles-and-practices',
    title: 'Software Testing: Principles and Practices',
    authors: ['Naresh Chauhan'],
    publisher: 'Oxford University Press',
    year: 2016,
    edition: '2nd edition',
    shelves: ['indian', 'foundations'],
    level: 'beginner',
    cover: '#1F4E79',
    blurb:
      'A thorough textbook on testing techniques, levels and test management, widely used in Indian engineering courses.',
  },
  {
    id: 'self-taught-software-tester',
    title: 'The Self-Taught Software Tester',
    authors: ['Chhavi Raj Dosaj'],
    year: 2020,
    shelves: ['indian', 'foundations'],
    level: 'beginner',
    cover: '#B23A48',
    blurb: 'A practical starting point for people teaching themselves software testing and looking for their first QA role.',
  },
  {
    id: 'mobile-testing-ready-reckoner',
    title: 'Mobile Testing Ready Reckoner',
    authors: ['Ajay Balamurugadas', 'Sundaresan Krishnaswami'],
    year: 2014,
    shelves: ['indian', 'performance'],
    level: 'beginner',
    cover: '#3B6E8F',
    blurb: 'A quick reference of ideas and checklists for testing mobile apps: devices, networks, interruptions and more.',
  },

  // ---- Foundations ----
  {
    id: 'lessons-learned-in-software-testing',
    title: 'Lessons Learned in Software Testing',
    subtitle: 'A Context-Driven Approach',
    authors: ['Cem Kaner', 'James Bach', 'Bret Pettichord'],
    publisher: 'Wiley',
    year: 2001,
    shelves: ['foundations'],
    level: 'beginner',
    cover: '#8C2F39',
    featured: true,
    blurb: 'Nearly 300 short, practical lessons on thinking like a tester. Still the book most testers recommend first.',
  },
  {
    id: 'taking-testing-seriously',
    title: 'Taking Testing Seriously',
    subtitle: 'The Rapid Software Testing Approach',
    authors: ['James Bach', 'Michael Bolton'],
    publisher: 'Wiley',
    year: 2025,
    shelves: ['foundations'],
    level: 'intermediate',
    cover: '#1B1B1B',
    featured: true,
    blurb: 'The Rapid Software Testing methodology, written down in full by the two people who created it.',
  },
  {
    id: 'explore-it',
    title: 'Explore It!',
    subtitle: 'Reduce Risk and Increase Confidence with Exploratory Testing',
    authors: ['Elisabeth Hendrickson'],
    publisher: 'Pragmatic Bookshelf',
    year: 2013,
    shelves: ['foundations'],
    level: 'beginner',
    cover: '#D9822B',
    featured: true,
    blurb: 'The best practical guide to exploratory testing: charters, heuristics and finding the bugs scripts miss.',
  },
  {
    id: 'art-of-software-testing',
    title: 'The Art of Software Testing',
    authors: ['Glenford J. Myers', 'Corey Sandler', 'Tom Badgett'],
    publisher: 'Wiley',
    year: 2011,
    edition: '3rd edition',
    shelves: ['foundations'],
    level: 'beginner',
    cover: '#2F4858',
    blurb: 'The classic on test case design: equivalence classes, boundary values and the psychology of testing.',
  },
  {
    id: 'perfect-software',
    title: 'Perfect Software and Other Illusions About Testing',
    authors: ['Gerald M. Weinberg'],
    publisher: 'Dorset House',
    year: 2008,
    shelves: ['foundations', 'agile'],
    level: 'beginner',
    cover: '#5C6B73',
    blurb: 'What testing can and cannot tell you, explained for testers and for the managers who read their reports.',
  },
  {
    id: 'practitioners-guide-to-test-design',
    title: "A Practitioner's Guide to Software Test Design",
    authors: ['Lee Copeland'],
    publisher: 'Artech House',
    year: 2003,
    shelves: ['foundations'],
    level: 'intermediate',
    cover: '#4A6741',
    blurb: 'Every major test design technique, from decision tables to pairwise testing, with clear worked examples.',
  },

  // ---- Test automation ----
  {
    id: 'hands-on-selenium-webdriver-with-java',
    title: 'Hands-On Selenium WebDriver with Java',
    subtitle: 'A Deep Dive into the Development of End-to-End Tests',
    authors: ['Boni García'],
    publisher: "O'Reilly",
    year: 2022,
    shelves: ['automation'],
    level: 'intermediate',
    tools: ['Selenium'],
    cover: '#43A047',
    blurb: 'Selenium 4 in depth from a Selenium committer, with JUnit, TestNG and Selenium Grid examples.',
  },
  {
    id: 'enhanced-test-automation-with-webdriverio',
    title: 'Enhanced Test Automation with WebdriverIO',
    authors: ['Paul M. Grossman', 'Larry C. Goddard'],
    publisher: 'Packt',
    year: 2023,
    shelves: ['automation'],
    level: 'intermediate',
    tools: ['WebdriverIO'],
    cover: '#E8590C',
    blurb: 'Building a robust WebdriverIO framework: selectors, page objects, cross-browser runs and CI pipelines.',
  },
  {
    id: 'python-testing-with-pytest',
    title: 'Python Testing with pytest',
    authors: ['Brian Okken'],
    publisher: 'Pragmatic Bookshelf',
    year: 2022,
    edition: '2nd edition',
    shelves: ['automation', 'developer'],
    level: 'beginner',
    tools: ['pytest'],
    cover: '#2B6CB0',
    featured: true,
    blurb: 'The go-to pytest book: fixtures, parametrisation, markers and plugins, explained step by step.',
  },
  {
    id: 'testing-javascript-applications',
    title: 'Testing JavaScript Applications',
    authors: ['Lucas da Costa'],
    publisher: 'Manning',
    year: 2021,
    shelves: ['automation', 'developer'],
    level: 'intermediate',
    tools: ['Jest'],
    cover: '#C9A227',
    blurb: 'Unit, integration and end-to-end testing for JavaScript apps, with Jest and a sensible testing strategy.',
  },
  {
    id: 'experiences-of-test-automation',
    title: 'Experiences of Test Automation',
    subtitle: 'Case Studies of Software Test Automation',
    authors: ['Dorothy Graham', 'Mark Fewster'],
    publisher: 'Addison-Wesley',
    year: 2012,
    shelves: ['automation'],
    level: 'intermediate',
    cover: '#6D4C41',
    blurb: 'Twenty-eight real automation projects, what worked and what failed. Useful before you design a framework.',
  },
  {
    id: 'hands-on-mobile-app-testing',
    title: 'Hands-On Mobile App Testing',
    authors: ['Daniel Knott'],
    publisher: 'Addison-Wesley',
    year: 2015,
    shelves: ['automation', 'performance'],
    level: 'beginner',
    tools: ['Appium'],
    cover: '#00897B',
    blurb: 'Testing mobile apps end to end: devices, platforms, automation tools and a mobile test strategy.',
  },

  // ---- Agile & quality culture ----
  {
    id: 'agile-testing',
    title: 'Agile Testing',
    subtitle: 'A Practical Guide for Testers and Agile Teams',
    authors: ['Lisa Crispin', 'Janet Gregory'],
    publisher: 'Addison-Wesley',
    year: 2009,
    shelves: ['agile'],
    level: 'beginner',
    cover: '#1565C0',
    featured: true,
    blurb: 'Where testers fit on an agile team, and the testing quadrants that half the industry now uses.',
  },
  {
    id: 'more-agile-testing',
    title: 'More Agile Testing',
    subtitle: 'Learning Journeys for the Whole Team',
    authors: ['Janet Gregory', 'Lisa Crispin'],
    publisher: 'Addison-Wesley',
    year: 2014,
    shelves: ['agile'],
    level: 'intermediate',
    cover: '#0D47A1',
    blurb: 'The follow-up: testing at scale, DevOps, exploratory testing and growing the skills of the whole team.',
  },
  {
    id: 'agile-testing-condensed',
    title: 'Agile Testing Condensed',
    subtitle: 'A Brief Introduction',
    authors: ['Janet Gregory', 'Lisa Crispin'],
    year: 2019,
    shelves: ['agile'],
    level: 'beginner',
    cover: '#5E92F3',
    blurb: 'The big ideas of agile testing in about a hundred pages. A good one to hand to your whole team.',
  },
  {
    id: 'specification-by-example',
    title: 'Specification by Example',
    subtitle: 'How Successful Teams Deliver the Right Software',
    authors: ['Gojko Adzic'],
    publisher: 'Manning',
    year: 2011,
    shelves: ['agile'],
    level: 'intermediate',
    tools: ['Cucumber'],
    cover: '#AD1457',
    blurb: 'Using concrete examples as requirements and tests at once. The thinking behind good BDD.',
  },
  {
    id: 'how-google-tests-software',
    title: 'How Google Tests Software',
    authors: ['James A. Whittaker', 'Jason Arbon', 'Jeff Carollo'],
    publisher: 'Addison-Wesley',
    year: 2012,
    shelves: ['agile'],
    level: 'intermediate',
    cover: '#34A853',
    blurb: 'How Google organised testing at scale: the SET and TE roles, test sizes and engineering-owned quality.',
  },
  {
    id: 'leading-quality',
    title: 'Leading Quality',
    subtitle: 'How Great Leaders Deliver High Quality Software and Accelerate Growth',
    authors: ['Ronald Cummings-John', 'Owais Peer'],
    year: 2019,
    shelves: ['agile'],
    level: 'intermediate',
    cover: '#283593',
    blurb: 'For QA leads and managers: making quality a business goal and building a team-wide quality culture.',
  },

  // ---- Unit testing & TDD ----
  {
    id: 'unit-testing-principles',
    title: 'Unit Testing Principles, Practices, and Patterns',
    authors: ['Vladimir Khorikov'],
    publisher: 'Manning',
    year: 2020,
    shelves: ['developer'],
    level: 'intermediate',
    cover: '#37474F',
    featured: true,
    blurb: 'What makes a unit test valuable, when to mock, and how to keep a test suite fast and trustworthy.',
  },
  {
    id: 'effective-software-testing',
    title: 'Effective Software Testing',
    subtitle: "A Developer's Guide",
    authors: ['Maurício Aniche'],
    publisher: 'Manning',
    year: 2022,
    shelves: ['developer'],
    level: 'beginner',
    cover: '#00695C',
    blurb: 'A systematic way for developers to design tests: specification-based, structural and property-based testing.',
  },
  {
    id: 'tdd-by-example',
    title: 'Test Driven Development: By Example',
    authors: ['Kent Beck'],
    publisher: 'Addison-Wesley',
    year: 2002,
    shelves: ['developer'],
    level: 'beginner',
    cover: '#B71C1C',
    blurb: 'The book that introduced TDD to most of the industry, worked through two small, complete examples.',
  },
  {
    id: 'goos',
    title: 'Growing Object-Oriented Software, Guided by Tests',
    authors: ['Steve Freeman', 'Nat Pryce'],
    publisher: 'Addison-Wesley',
    year: 2009,
    shelves: ['developer'],
    level: 'advanced',
    cover: '#4E342E',
    blurb: 'Outside-in TDD on a real project: acceptance tests first, mocks used well, design shaped by tests.',
  },
  {
    id: 'xunit-test-patterns',
    title: 'xUnit Test Patterns',
    subtitle: 'Refactoring Test Code',
    authors: ['Gerard Meszaros'],
    publisher: 'Addison-Wesley',
    year: 2007,
    shelves: ['developer'],
    level: 'advanced',
    cover: '#455A64',
    blurb: 'The reference on test smells, test doubles and patterns for keeping automated test code clean.',
  },

  // ---- Performance & reliability ----
  {
    id: 'art-of-application-performance-testing',
    title: 'The Art of Application Performance Testing',
    authors: ['Ian Molyneaux'],
    publisher: "O'Reilly",
    year: 2014,
    edition: '2nd edition',
    shelves: ['performance'],
    level: 'intermediate',
    cover: '#C62828',
    blurb: 'Planning, running and analysing performance tests, from load models to reading the results.',
  },
  {
    id: 'chaos-engineering',
    title: 'Chaos Engineering',
    subtitle: 'System Resiliency in Practice',
    authors: ['Casey Rosenthal', 'Nora Jones'],
    publisher: "O'Reilly",
    year: 2020,
    shelves: ['performance'],
    level: 'advanced',
    cover: '#212121',
    blurb: 'Testing how systems behave when things break, from the engineers who started the practice at Netflix.',
  },
  {
    id: 'continuous-delivery',
    title: 'Continuous Delivery',
    subtitle: 'Reliable Software Releases through Build, Test, and Deployment Automation',
    authors: ['Jez Humble', 'David Farley'],
    publisher: 'Addison-Wesley',
    year: 2010,
    shelves: ['performance', 'agile'],
    level: 'intermediate',
    cover: '#1A237E',
    blurb: 'The deployment pipeline and where automated tests live in it. Essential for anyone owning CI.',
  },
];

// Where "Find this book" links go. Set `tag` to an Amazon Associates id to
// earn a referral fee on purchases; leave it empty for plain links.
export const BOOK_STORE = {
  name: 'Amazon',
  base: 'https://www.amazon.in/s',
  tag: '',
};

export function bookUrl(book) {
  // A book can name its exact store page; otherwise link to a store search.
  if (book.url) {
    if (!BOOK_STORE.tag) return book.url;
    const u = new URL(book.url);
    u.searchParams.set('tag', BOOK_STORE.tag);
    return u.toString();
  }
  const params = new URLSearchParams({ k: `${book.title} ${book.authors[0]}`, i: 'stripbooks' });
  if (BOOK_STORE.tag) params.set('tag', BOOK_STORE.tag);
  return `${BOOK_STORE.base}?${params}`;
}

export function authorLine(authors) {
  if (authors.length <= 2) return authors.join(' & ');
  return `${authors.slice(0, -1).join(', ')} & ${authors[authors.length - 1]}`;
}

export function trackBook(event, book, placement) {
  try {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event, book_id: book?.id, book_title: book?.title, book_placement: placement });
  } catch {
    /* tracking must never break the page */
  }
}
