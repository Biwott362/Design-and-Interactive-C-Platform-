/**
 * Learning modules planned for CodeAble.
 * `available` stays false until a module is actually implemented.
 * The Learn C++ dashboard loads full module details from the API.
 */
const modules = [
  {
    id: 'variables',
    title: 'Variables & Data Types',
    description: 'Store values in memory and see how int, double, char, bool and string differ.',
    icon: 'x = 5',
    available: true,
    to: '/learn/variables',
  },
  {
    id: 'decisions',
    title: 'Decision Making',
    description: 'Follow program flow through if, else if, else and switch statements.',
    icon: 'if ( )',
    available: false,
  },
  {
    id: 'loops',
    title: 'Loops',
    description: 'Watch for, while and do-while loops repeat step by step.',
    icon: 'for',
    available: false,
  },
  {
    id: 'functions',
    title: 'Functions',
    description: 'Understand parameters, return values and the call stack.',
    icon: 'f( )',
    available: false,
  },
  {
    id: 'arrays',
    title: 'Arrays',
    description: 'Visualise indexed storage and traverse arrays element by element.',
    icon: '[ ]',
    available: false,
  },
  {
    id: 'debugging',
    title: 'Basic Debugging',
    description: 'Learn to read compiler errors and find common logic mistakes.',
    icon: 'bug',
    available: false,
  },
]

export default modules
