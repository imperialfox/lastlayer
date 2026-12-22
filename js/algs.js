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
    { id: 'oll-t', look: 2, name: 'T', alg: "r U R' U' r' F R F'" },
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
};
