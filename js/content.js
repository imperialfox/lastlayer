/* Lastlayer · content.js (0.4.0, Q04)
   The words and pictures of the levels and their stages: the widgets on Home's "Your path" (LL-001) and on Learn
   (LL-002), and the explanation each shows when held (LL-006, D11). Plain data: nothing here runs.
   - Explanations are formal, as Apple would word them, with no "Why" label (D12). Agreed in wireframes round 9.
   - Each stage has a permanent id, `<level>.<stage>`: the seen marks (from Q05) use these, so never reuse or rename one.
   - pic: a 3 × 3 face read row by row, in the colour letters of CUBE (W Y G B R O) with . for a square that doesn't
     matter (shown grey), the stage's goal as seen from above.
   - count: shown on the widget instead of a dash (a case count, or "4 parts").
   - page: the stage is a page of its own (Hands and moves, Q10, js/hands.js) rather than a solve on the guided step;
     icon: an ICON name (js/app.js) shown instead of pic.
   - soon: Advanced and Expert are not taught in version 1 (Blueprint decision 1a); their widgets say so.
   Plain script (not a module): files share one global scope and load in the order listed in index.html. */
const LESSONS = {
  levels: [
    {
      id: 'foundation',
      name: 'Foundation',
      sub: 'Beginner method',
      stages: [
        { id: 'foundation.hands', name: 'Hands and moves', page: 'hands', icon: 'hand', text: 'Shows how to hold the cube and which finger turns each move. Good habits are easier to learn on the first solve than to correct later.' },
        { id: 'foundation.cross', name: 'Cross', pic: '.W.WWW.W.', text: 'Builds a white cross on the bottom face, with each edge lined up with the centre beside it. Every later stage starts from it.' },
        { id: 'foundation.corners', name: 'Corners', pic: 'WWWWWWWWW', text: 'Places the four white corners between the cross edges. This completes the first layer.' },
        { id: 'foundation.middle', name: 'Middle layer', pic: '...RRRRRR', text: 'Moves the four middle edges into place without disturbing the first layer. After this stage, two layers are complete.' },
        { id: 'foundation.lastLayer', name: 'Last layer', pic: 'YYYYYYYYY', count: '4 parts', text: 'Solves the last layer in four parts. You make a yellow cross, line up its edges, then place and twist the corners.' },
      ],
    },
    {
      id: 'intermediate',
      name: 'Intermediate',
      sub: 'CFOP, 2-look',
      stages: [
        { id: 'intermediate.cross', name: 'Better cross', pic: '.W.WWW.W.', text: 'Plans the whole cross before the first turn, instead of placing one edge at a time. This saves moves, and leaves you free to look for the pieces for the next stage.' },
        { id: 'intermediate.f2l', name: 'F2L pairs', pic: '....RR.RR', text: 'Pairs each corner with its edge and inserts them together. This solves the first two layers in fewer moves than the beginner method.' },
        { id: 'intermediate.oll', name: '2-look OLL', pic: 'Y.YYYYY.Y', count: '9 cases', text: 'Turns the whole top face yellow in two steps. Nine short algorithms cover every case.' },
        { id: 'intermediate.pll', name: '2-look PLL', pic: 'YYYYYYYYY', count: '6 cases', text: 'Moves the top layer pieces to their places in two steps. Six algorithms finish the solve.' },
      ],
    },
    {
      id: 'advanced',
      name: 'Advanced',
      sub: 'Full CFOP',
      soon: true, // but a stage with a set opens it on the Algorithms tab (D53)
      stages: [
        { id: 'advanced.oll', name: 'Full OLL', set: 'oll', pic: 'Y..YYY..Y', count: '57 cases', text: 'Makes the top face yellow in one step. Each of the 57 cases has its own algorithm.' },
        { id: 'advanced.pll', name: 'Full PLL', set: 'pll', pic: 'YYYYYYYYY', count: '21 cases', text: 'Finishes the cube in one step once the top face is yellow. Each of the 21 cases has its own algorithm.' },
        { id: 'advanced.f2l', name: 'Faster F2L', pic: '...RRRRRR', text: 'Teaches shorter ways to pair and insert pieces, including from the back slots. Fewer turns mean faster solves.' },
        { id: 'advanced.lookAhead', name: 'Look ahead', pic: '....Y....', text: 'Trains you to find the next pair while solving the current one. This cuts the pauses between pairs, which is where most of the time goes.' },
      ],
    },
    {
      id: 'expert',
      name: 'Expert',
      sub: 'Beyond CFOP',
      soon: true,
      expert: true, // D04, D08 shown only when Settings › Levels › Show Expert level is on, and mentioned nowhere else
      stages: [
        { id: 'expert.blind', name: 'Blindfolded', pic: '.........', text: 'Teaches you to memorise the cube, then solve it without looking. You solve the pieces one at a time with a small set of moves.' },
        { id: 'expert.coll', name: 'COLL', pic: 'Y.YYYYY.Y', count: '42 cases', text: 'Solves the last layer corners while the edges are already oriented. Only the edges are left to place.' },
        { id: 'expert.zbll', name: 'ZBLL', pic: 'YYYYYYYYY', count: '472 cases', text: 'Solves the whole last layer in one algorithm once its edges are oriented. It covers 472 cases and takes a long time to learn.' },
        { id: 'expert.fmc', name: 'Fewest moves', pic: 'W...W...W', text: 'Finds a solution in as few moves as possible, with time to plan. It uses blocks and insertions rather than fixed algorithms.' },
      ],
    },
  ],
  // LL-005 first open (D25): the answer is saved as settings.start, and sets the level and where the path starts;
  // short is how Settings › Where you start shows it
  starts: [
    { id: 'new', name: 'Not yet', short: 'Beginner method', sub: 'Start with the beginner method', pic: 'RGBYWOYBR', level: 'foundation' },
    { id: 'last-layer', name: 'I get stuck on the last layer', short: 'Last layer', sub: 'Start at the last layer', pic: 'YYRBYYGYO', level: 'foundation' },
    // the speed test opens next, to set a starting time (Q07); the lessons start at Intermediate
    { id: 'solver', name: 'Yes', short: 'Intermediate', sub: 'Time five solves, then Intermediate', pic: 'YYYYYYYYY', level: 'intermediate' },
  ],
  // the levels Home's picker offers (D13): Expert is never on Home (D08)
  picker: ['foundation', 'intermediate', 'advanced'],
};
