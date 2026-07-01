const LEVELS = [
  {
    name: 'SECTOR 1',
    waves: [
      { enemies: [{ type: 'grunt', count: 5 }] },
      { enemies: [{ type: 'grunt', count: 8 }] },
    ]
  },
  {
    name: 'SECTOR 2',
    waves: [
      { enemies: [{ type: 'grunt', count: 5 }, { type: 'runner', count: 3 }] },
      { enemies: [{ type: 'grunt', count: 6 }, { type: 'runner', count: 4 }] },
      { enemies: [{ type: 'runner', count: 9 }] },
    ]
  },
  {
    name: 'SECTOR 3',
    waves: [
      { enemies: [{ type: 'grunt', count: 6 }, { type: 'runner', count: 3 }, { type: 'brute', count: 1 }] },
      { enemies: [{ type: 'grunt', count: 5 }, { type: 'brute', count: 2 }] },
      { enemies: [{ type: 'runner', count: 7 }, { type: 'brute', count: 2 }] },
    ]
  },
  {
    name: 'SECTOR 4',
    waves: [
      { enemies: [{ type: 'grunt', count: 8 }, { type: 'runner', count: 5 }, { type: 'brute', count: 2 }] },
      { enemies: [{ type: 'grunt', count: 6 }, { type: 'runner', count: 6 }, { type: 'brute', count: 3 }] },
      { enemies: [{ type: 'runner', count: 10 }, { type: 'brute', count: 3 }] },
      { enemies: [{ type: 'grunt', count: 10 }, { type: 'brute', count: 4 }] },
    ]
  },
  {
    name: 'FINAL SECTOR',
    waves: [
      { enemies: [{ type: 'grunt', count: 10 }, { type: 'runner', count: 8 }, { type: 'brute', count: 3 }] },
      { enemies: [{ type: 'runner', count: 12 }, { type: 'brute', count: 5 }] },
      { enemies: [{ type: 'grunt', count: 8 }, { type: 'runner', count: 6 }, { type: 'brute', count: 6 }] },
      { enemies: [{ type: 'brute', count: 8 }, { type: 'runner', count: 12 }] },
    ]
  }
];
