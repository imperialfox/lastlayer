/* Lastlayer · algs.js (0.3.0, Q03)
   Lastlayer's own algorithm list: every sequence the teaching solver (js/solver.js) uses, and the cases Practise (Q06)
   and the warm-up (Q08) will draw from. Written for Lastlayer, not copied from a site (Blueprint, recon risk 4); the
   F2L table is worked out by tools/f2l.js. The tests check that every line solves its case.
   Plain script (not a module): files share one global scope and load in the order listed in index.html.

   Every algorithm is written for the cube held as the lessons hold it: white centre underneath, the case at the front
   and right. A case's `id` is permanent (seen marks and practice times will refer to it), so ids are never reused or
   renumbered; a better algorithm for the same case just replaces the `alg`. */
const ALGS = {
  // Foundation, the beginner method: a few short sequences, each repeated as the lesson says
  foundation: {
    // white corners: with the corner above its slot at the front right, repeat until it is white side down
    corner: "R U R' U'",
    // the same four moves backwards. With the corner's white square facing the front, this once equals the line above five
    // times (0.6.2)
    cornerBack: "U R U' R'",
    // middle layer: the edge at the front of the top layer goes down to the right or to the left
    edgeRight: "U R U' R' U' F' U F",
    edgeLeft: "U' L' U L U F U' F'",
    // yellow cross: from a dot, an L shape at the back left, or a line from left to right
    yellowCross: "F R U R' U' F'",
    // line up edges: with two matching edges at the back and right; it swaps the front and left edges
    lineUpEdges: "R U R' U R U2 R'",
    // place corners: keeps the front-right corner where it is and moves the other three round
    placeCorners: "U R U' L' U R' U' L",
    // twist corners: repeat until the front-right corner's yellow square faces up
    twistCorner: "R' D' R D",
    // backwards: with the yellow square facing the front, this twice equals the line above four times (0.6.2)
    twistCornerBack: "D' R' D R",
  },

  // Intermediate F2L: the corner and edge of the front-right slot, with the cross and other slots done. A case is where
  // the two pieces are (`corner`: the square holding the corner's white, `edge`: the square holding the edge's front
  // colour, both as CUBE square numbers), up to a turn of the top. Worked out by tools/f2l.js.
  f2l: [
    { id: 'f2l-01', corner: 0, edge: 1, alg: "R2 U2 R' U' R U' R2" },
    { id: 'f2l-02', corner: 0, edge: 46, alg: "U2 F' U2 F U F' U' F" },
    { id: 'f2l-03', corner: 0, edge: 3, alg: "U2 R U2 R' U' R U R'" },
    { id: 'f2l-04', corner: 0, edge: 37, alg: "F U2 F' U' F U' F2 U' F" },
    { id: 'f2l-05', corner: 0, edge: 5, alg: "R U R' U R U' R'" },
    { id: 'f2l-06', corner: 0, edge: 10, alg: "U F' U2 F U' F' U F" },
    { id: 'f2l-07', corner: 0, edge: 7, alg: "U' R U2 R' U R U' R'" },
    { id: 'f2l-08', corner: 0, edge: 19, alg: "F' U' F U' F' U F" },
    { id: 'f2l-09', corner: 0, edge: 12, alg: "U2 F' U F U' R U' R'" },
    { id: 'f2l-10', corner: 0, edge: 23, alg: "R2 U2 R2 U' R2 U' R2" },
    { id: 'f2l-11', corner: 36, edge: 1, alg: "U' F' U2 F U' R U R'" },
    { id: 'f2l-12', corner: 36, edge: 46, alg: "F' U2 F" },
    { id: 'f2l-13', corner: 36, edge: 3, alg: "U R U' R' U R U R'" },
    { id: 'f2l-14', corner: 36, edge: 37, alg: "U2 R U' R' U2 F' U' F" },
    { id: 'f2l-15', corner: 36, edge: 5, alg: "R U' R' U' R U R'" },
    { id: 'f2l-16', corner: 36, edge: 10, alg: "U' F' U' F U F' U2 F" },
    { id: 'f2l-17', corner: 36, edge: 7, alg: "U2 R U R'" },
    { id: 'f2l-18', corner: 36, edge: 19, alg: "U' F' U2 F U F' U2 F" },
    { id: 'f2l-19', corner: 36, edge: 12, alg: "F' U F U R U R'" },
    { id: 'f2l-20', corner: 36, edge: 23, alg: "U R U2 R' U R U R'" },
    { id: 'f2l-21', corner: 47, edge: 1, alg: "U2 F' U F U2 R U R'" },
    { id: 'f2l-22', corner: 47, edge: 46, alg: "U' F' U F U' F' U' F" },
    { id: 'f2l-23', corner: 47, edge: 3, alg: "R U2 R'" },
    { id: 'f2l-24', corner: 47, edge: 37, alg: "U R U2 R' U F' U' F" },
    { id: 'f2l-25', corner: 47, edge: 5, alg: "U R U2 R' U' R U2 R'" },
    { id: 'f2l-26', corner: 47, edge: 10, alg: "U2 F' U' F" },
    { id: 'f2l-27', corner: 47, edge: 7, alg: "U R U R' U' R U2 R'" },
    { id: 'f2l-28', corner: 47, edge: 19, alg: "F' U F U F' U' F" },
    { id: 'f2l-29', corner: 47, edge: 12, alg: "R U R' U' F' U F" },
    { id: 'f2l-30', corner: 47, edge: 23, alg: "U F' U' F U2 F' U' F" },
    { id: 'f2l-31', corner: 15, edge: 1, alg: "R U2 R' U2 R U R'" },
    { id: 'f2l-32', corner: 15, edge: 46, alg: "U2 F' U F U' F' U F" },
    { id: 'f2l-33', corner: 15, edge: 12, alg: "F' U F U F' U F U' R U R'" },
    { id: 'f2l-34', corner: 15, edge: 23, alg: "R U2 R U R' U R U2 R2" },
    { id: 'f2l-35', corner: 26, edge: 1, alg: "U F' U' F U' R U2 R'" },
    { id: 'f2l-36', corner: 26, edge: 46, alg: "R U' R' F' U' F" },
    { id: 'f2l-37', corner: 26, edge: 12, alg: "F' U F U2 R U R' U R U' R'" },
    { id: 'f2l-38', corner: 26, edge: 23, alg: "R2 U2 R' U' R U' R' U2 R'" },
    { id: 'f2l-39', corner: 29, edge: 1, alg: "F' U F U R U' R'" },
    { id: 'f2l-40', corner: 29, edge: 46, alg: "U R U2 R' U2 F' U' F" },
    { id: 'f2l-41', corner: 29, edge: 12, alg: "F' U F U' R U2 R' U' R U2 R'" },
  ],

  // 2-look OLL: first the yellow cross, then the whole top face. Nine algorithms; a dot takes the line's and then the
  // L shape's.
  oll: [
    { id: 'oll-line', look: 1, name: 'Line', alg: "F R U R' U' F'" },
    { id: 'oll-l', look: 1, name: 'L shape', alg: "f R U R' U' f'" },
    { id: 'oll-sune', look: 2, name: 'Sune', alg: "R U R' U R U2 R'" },
    { id: 'oll-antisune', look: 2, name: 'Antisune', alg: "R U2 R' U' R U' R'" },
    { id: 'oll-h', look: 2, name: 'H', alg: "R U R' U R U' R' U R U2 R'" },
    { id: 'oll-pi', look: 2, name: 'Pi', alg: "R U2 R2 U' R2 U' R2 U2 R" },
    { id: 'oll-headlights', look: 2, name: 'Headlights', alg: "R2 D R' U2 R D' R' U2 R'" },
    { id: 'oll-t', look: 2, name: 'T (chameleon)', alg: "r U R' U' r' F R F'" },
    { id: 'oll-bowtie', look: 2, name: 'Bowtie', alg: "F' r U R' U' r' F R" },
  ],

  // 2-look PLL: first the corners, then the edges. Six algorithms, named as cubers name them (Ivan, 21 Dec 2026).
  pll: [
    { id: 'pll-adjacent', look: 1, name: 'T perm', alg: "R U R' U' R' F R2 U' R' U' R U R' F'" },
    { id: 'pll-diagonal', look: 1, name: 'Y perm', alg: "F R U' R' U' R U R' F' R U R' U' R' F R F'" },
    { id: 'pll-ua', look: 2, name: 'Ua perm', alg: "R U' R U R U R U' R' U' R2" },
    { id: 'pll-ub', look: 2, name: 'Ub perm', alg: "R2 U R U R' U' R' U' R' U R'" },
    { id: 'pll-h', look: 2, name: 'H perm', alg: "M2 U M2 U2 M2 U M2" },
    { id: 'pll-z', look: 2, name: 'Z perm', alg: "M' U M2 U M2 U M' U2 M2 U'" },
  ],

  // Full OLL (Q11): all 57 cases by their usual numbers, in the shapes cubers group them by. The seven with the yellow
  // cross already there are the 2-look cases above (`same`), so a case has one id, one set of moves and one mark. `alt`
  // is a second good way, tested like the first.
  ollFull: [
    { n: 1, id: 'full-oll-01', shape: 'Dot', group: 'Dots', alg: "R U2 R2 F R F' U2 R' F R F'" },
    { n: 2, id: 'full-oll-02', shape: 'Dot', group: 'Dots', alg: "F R U R' U' F' f R U R' U' f'" },
    { n: 3, id: 'full-oll-03', shape: 'Dot', group: 'Dots', alg: "f R U R' U' f' U' F R U R' U' F'" },
    { n: 4, id: 'full-oll-04', shape: 'Dot', group: 'Dots', alg: "f R U R' U' f' U F R U R' U' F'" },
    { n: 5, id: 'full-oll-05', shape: 'Square', group: 'Squares', alg: "r' U2 R U R' U r" },
    { n: 6, id: 'full-oll-06', shape: 'Square', group: 'Squares', alg: "r U2 R' U' R U' r'" },
    { n: 7, id: 'full-oll-07', shape: 'Small lightning', group: 'Small lightning', alg: "r U R' U R U2 r'" },
    { n: 8, id: 'full-oll-08', shape: 'Small lightning', group: 'Small lightning', alg: "r' U' R U' R' U2 r" },
    { n: 9, id: 'full-oll-09', shape: 'Fish', group: 'Fish', alg: "R U R' U' R' F R2 U R' U' F'" },
    { n: 10, id: 'full-oll-10', shape: 'Fish', group: 'Fish', alg: "R U R' U R' F R F' R U2 R'" },
    { n: 11, id: 'full-oll-11', shape: 'Small lightning', group: 'Small lightning', alg: "r U R' U R' F R F' R U2 r'" },
    { n: 12, id: 'full-oll-12', shape: 'Small lightning', group: 'Small lightning', alg: "M' R' U' R U' R' U2 R U' R r'" },
    { n: 13, id: 'full-oll-13', shape: 'Knight', group: 'Knights', alg: "F U R U' R2 F' R U R U' R'" },
    { n: 14, id: 'full-oll-14', shape: 'Knight', group: 'Knights', alg: "R' F R U R' F' R F U' F'" },
    { n: 15, id: 'full-oll-15', shape: 'Knight', group: 'Knights', alg: "r' U' r R' U' R U r' U r" },
    { n: 16, id: 'full-oll-16', shape: 'Knight', group: 'Knights', alg: "r U r' R U R' U' r U' r'" },
    { n: 17, id: 'full-oll-17', shape: 'Dot', group: 'Dots', alg: "R U R' U R' F R F' U2 R' F R F'" },
    { n: 18, id: 'full-oll-18', shape: 'Dot', group: 'Dots', alg: "r U R' U R U2 r2 U' R U' R' U2 r" },
    { n: 19, id: 'full-oll-19', shape: 'Dot', group: 'Dots', alg: "M U R U R' U' M' R' F R F'" },
    { n: 20, id: 'full-oll-20', shape: 'Dot', group: 'Dots', alg: "r U R' U' M2 U R U' R' U' M'" },
    { n: 21, same: 'oll-h', shape: 'H', group: 'Crosses' },
    { n: 22, same: 'oll-pi', shape: 'Pi', group: 'Crosses' },
    { n: 23, same: 'oll-headlights', shape: 'Headlights', group: 'Crosses' },
    { n: 24, same: 'oll-t', shape: 'T (chameleon)', group: 'Crosses' },
    { n: 25, same: 'oll-bowtie', shape: 'Bowtie', group: 'Crosses' },
    { n: 26, same: 'oll-antisune', shape: 'Antisune', group: 'Crosses' },
    { n: 27, same: 'oll-sune', shape: 'Sune', group: 'Crosses' },
    { n: 28, id: 'full-oll-28', shape: 'Stealth', group: 'All corners', alg: "r U R' U' r' R U R U' R'" },
    { n: 29, id: 'full-oll-29', shape: 'Awkward', group: 'Awkward', alg: "R U R' U' R U' R' F' U' F R U R'" },
    { n: 30, id: 'full-oll-30', shape: 'Awkward', group: 'Awkward', alg: "F R' F R2 U' R' U' R U R' F2" },
    { n: 31, id: 'full-oll-31', shape: 'P', group: 'Ps', alg: "R' U' F U R U' R' F' R" },
    { n: 32, id: 'full-oll-32', shape: 'P', group: 'Ps', alg: "L U F' U' L' U L F L'" },
    { n: 33, id: 'full-oll-33', shape: 'T', group: 'Ts', alg: "R U R' U' R' F R F'" },
    { n: 34, id: 'full-oll-34', shape: 'C', group: 'Cs', alg: "R U R2 U' R' F R U R U' F'" },
    { n: 35, id: 'full-oll-35', shape: 'Fish', group: 'Fish', alg: "R U2 R2 F R F' R U2 R'" },
    { n: 36, id: 'full-oll-36', shape: 'W', group: 'Ws', alg: "L' U' L U' L' U L U L F' L' F" },
    { n: 37, id: 'full-oll-37', shape: 'Fish', group: 'Fish', alg: "F R' F' R U R U' R'" },
    { n: 38, id: 'full-oll-38', shape: 'W', group: 'Ws', alg: "R U R' U R U' R' U' R' F R F'" },
    { n: 39, id: 'full-oll-39', shape: 'Big lightning', group: 'Big lightning', alg: "L F' L' U' L U F U' L'" },
    { n: 40, id: 'full-oll-40', shape: 'Big lightning', group: 'Big lightning', alg: "R' F R U R' U' F' U R" },
    { n: 41, id: 'full-oll-41', shape: 'Awkward', group: 'Awkward', alg: "R U R' U R U2 R' F R U R' U' F'" },
    { n: 42, id: 'full-oll-42', shape: 'Awkward', group: 'Awkward', alg: "R' U' R U' R' U2 R F R U R' U' F'" },
    { n: 43, id: 'full-oll-43', shape: 'P', group: 'Ps', alg: "F' U' L' U L F" },
    { n: 44, id: 'full-oll-44', shape: 'P', group: 'Ps', alg: "f R U R' U' f'" },
    { n: 45, id: 'full-oll-45', shape: 'T', group: 'Ts', alg: "F R U R' U' F'" },
    { n: 46, id: 'full-oll-46', shape: 'C', group: 'Cs', alg: "R' U' R' F R F' U R" },
    { n: 47, id: 'full-oll-47', shape: 'Small L', group: 'Small Ls', alg: "R' U' R' F R F' R' F R F' U R" },
    { n: 48, id: 'full-oll-48', shape: 'Small L', group: 'Small Ls', alg: "F R U R' U' R U R' U' F'" },
    { n: 49, id: 'full-oll-49', shape: 'Small L', group: 'Small Ls', alg: "r U' r2 U r2 U r2 U' r" },
    { n: 50, id: 'full-oll-50', shape: 'Small L', group: 'Small Ls', alg: "r' U r2 U' r2 U' r2 U r'" },
    { n: 51, id: 'full-oll-51', shape: 'Line', group: 'Lines', alg: "F U R U' R' U R U' R' F'" },
    { n: 52, id: 'full-oll-52', shape: 'Line', group: 'Lines', alg: "R' U' R U' R' U F' U F R" },
    { n: 53, id: 'full-oll-53', shape: 'Small L', group: 'Small Ls', alg: "r' U' R U' R' U R U' R' U2 r" },
    { n: 54, id: 'full-oll-54', shape: 'Small L', group: 'Small Ls', alg: "r U R' U R U' R' U R U2 r'" },
    { n: 55, id: 'full-oll-55', shape: 'Line', group: 'Lines', alg: "R' F R U R U' R2 F' R2 U' R' U R U R'" },
    { n: 56, id: 'full-oll-56', shape: 'Line', group: 'Lines', alg: "r' U' r U' R' U R U' R' U R r' U r" },
    { n: 57, id: 'full-oll-57', shape: 'Mummy', group: 'All corners', alg: "R U R' U' M' U R U' r'" },
  ],

  // Full PLL (Q11): all 21 cases. The four with only edges to move are the 2-look cases above (`same`). The T and Y
  // perms have ids of their own here: 2-look uses their moves for any edges, and here every piece matters.
  pllFull: [
    { n: 'Aa', id: 'full-pll-aa', group: 'Corners only', alg: "x R' U R' D2 R U' R' D2 R2 x'" },
    { n: 'Ab', id: 'full-pll-ab', group: 'Corners only', alg: "x R2 D2 R U R' D2 R U' R x'" },
    { n: 'E', id: 'full-pll-e', group: 'Corners only', alg: "x' R U' R' D R U R' D' R U R' D R U' R' D' x" },
    { n: 'H', same: 'pll-h', group: 'Edges only', alt: "R2 U2 R U2 R2 U2 R2 U2 R U2 R2" },
    { n: 'Ua', same: 'pll-ua', group: 'Edges only', alt: "M2 U M U2 M' U M2" },
    { n: 'Ub', same: 'pll-ub', group: 'Edges only', alt: "M2 U' M U2 M' U' M2" },
    { n: 'Z', same: 'pll-z', group: 'Edges only' },
    { n: 'F', id: 'full-pll-f', group: 'Edges and corners', alg: "R' U' F' R U R' U' R' F R2 U' R' U' R U R' U R" },
    { n: 'Ga', id: 'full-pll-ga', group: 'Edges and corners', alg: "R2 U R' U R' U' R U' R2 U' D R' U R D'" },
    { n: 'Gb', id: 'full-pll-gb', group: 'Edges and corners', alg: "R' U' R U D' R2 U R' U R U' R U' R2 D" },
    { n: 'Gc', id: 'full-pll-gc', group: 'Edges and corners', alg: "R2 U' R U' R U R' U R2 U D' R U' R' D" },
    { n: 'Gd', id: 'full-pll-gd', group: 'Edges and corners', alg: "R U R' U' D R2 U' R U' R' U R' U R2 D'" },
    { n: 'Ja', id: 'full-pll-ja', group: 'Edges and corners', alg: "x R2 F R F' R U2 r' U r U2 x'" },
    { n: 'Jb', id: 'full-pll-jb', group: 'Edges and corners', alg: "R U R' F' R U R' U' R' F R2 U' R'" },
    { n: 'Na', id: 'full-pll-na', group: 'Edges and corners', alg: "R U R' U R U R' F' R U R' U' R' F R2 U' R' U2 R U' R'" },
    { n: 'Nb', id: 'full-pll-nb', group: 'Edges and corners', alg: "R' U R U' R' F' U' F R U R' F R' F' R U' R" },
    { n: 'Ra', id: 'full-pll-ra', group: 'Edges and corners', alg: "R U' R' U' R U R D R' U' R D' R' U2 R'" },
    { n: 'Rb', id: 'full-pll-rb', group: 'Edges and corners', alg: "R2 F R U R U' R' F' R U2 R' U2 R" },
    { n: 'T', id: 'full-pll-t', group: 'Edges and corners', alg: "R U R' U' R' F R2 U' R' U' R U R' F'" },
    { n: 'V', id: 'full-pll-v', group: 'Edges and corners', alg: "R' U R' U' R D' R' D R' U D' R2 U' R2 D R2" },
    { n: 'Y', id: 'full-pll-y', group: 'Edges and corners', alg: "F R U' R' U' R U R' F' R U R' U' R' F R F'" },
  ],
};
