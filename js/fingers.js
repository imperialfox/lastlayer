/* Lastlayer · fingers.js (0.6.0, Q10)
   Which finger or wrist turns each move: the one shared table behind the finger labels under every move the app shows
   (D41), the finger table on Hands and moves (LL-016) and the drills. One standard grip for everyone (D42).
   - Every entry: short (the label under a move), who (the finger in full), how (what it does, from the home grip:
     thumbs on the front, index fingers on the top layer's back corners) and avoid (the habit to stay clear of).
   - Directions follow CUBE: U brings the back-right corner towards you, D the back-left one, M' the bottom of the slice.
   - Wide moves are turned like their face, two layers at once. Lastlayer's own algorithms have no B; one that isn't
     Lastlayer's, or a cross, can, so B has its fingers too.
   - A move with no entry gives null and no label; tests/test_hands.py fails if that can ever happen.
   Plain script (not a module): files share one global scope and load in the order listed in index.html. */
const FINGERS = (() => {
  const RIGHT = 'Pushing with the fingertips. Use the wrist, and keep the left hand still.';
  const LEFT = 'Lifting the cube off the right hand. The left wrist does the work.';
  const DROP = 'Letting the cube drop into the palms. The ring finger pulls and the others keep holding.';
  const SLICE = 'Using the thumb or the whole hand. Reach underneath with one ring finger, thumbs still on the front.';
  const ROTATE = 'Turning the whole cube out of habit. Each rotation is a pause.';
  const T = {
    R: { short: 'R wrist', who: 'Right wrist', how: 'Tilts a little away from you.', avoid: RIGHT },
    "R'": { short: 'R wrist', who: 'Right wrist', how: 'Tilts back towards you.', avoid: RIGHT },
    R2: { short: 'R wrist ×2', who: 'Right wrist', how: 'Two tilts in one movement.', avoid: RIGHT },
    L: { short: 'L wrist', who: 'Left wrist', how: 'Tilts a little towards you.', avoid: LEFT },
    "L'": { short: 'L wrist', who: 'Left wrist', how: 'Tilts back away from you.', avoid: LEFT },
    L2: { short: 'L wrist ×2', who: 'Left wrist', how: 'Two tilts in one movement.', avoid: LEFT },
    U: { short: 'R index', who: 'Right index finger', how: "Flicks the top layer's back-right corner towards you.", avoid: 'Rolling the whole hand. Only the index finger moves.' },
    "U'": { short: 'L index', who: 'Left index finger', how: "Flicks the top layer's back-left corner towards you.", avoid: 'Pulling it back with the right hand, which means changing your grip straight after.' },
    U2: { short: 'R index, middle', who: 'Right index finger, then middle', how: 'A double flick, the middle finger straight after the index.', avoid: 'Two separate pushes with one finger.' },
    F: { short: 'R index', who: 'Right index finger', how: "Reaches over and pulls the front face's top-right corner down.", avoid: 'Twisting the whole cube towards you to reach the front.' },
    "F'": { short: 'L index', who: 'Left index finger', how: "Pulls the front face's top-left corner down. The right thumb pushing up works too.", avoid: 'Turning the cube to reach it.' },
    F2: { short: 'R index ×2', who: 'Right index finger', how: 'Two pulls, one straight after the other.', avoid: 'Twisting the whole cube towards you to reach the front.' },
    D: { short: 'L ring', who: 'Left ring finger', how: "Pulls the bottom layer's back-left corner towards you.", avoid: DROP },
    "D'": { short: 'R ring', who: 'Right ring finger', how: "Pulls the bottom layer's back-right corner towards you.", avoid: DROP },
    D2: { short: 'L ring ×2', who: 'Left ring finger', how: 'Two pulls, one straight after the other.', avoid: DROP },
    B: { short: 'L ring', who: 'Left ring finger', how: "Pulls the back face's left side down.", avoid: 'Turning the cube round to reach the back.' },
    "B'": { short: 'R ring', who: 'Right ring finger', how: "Pulls the back face's right side down.", avoid: 'Turning the cube round to reach the back.' },
    B2: { short: 'L ring ×2', who: 'Left ring finger', how: 'Two pulls, one straight after the other.', avoid: 'Turning the cube round to reach the back.' },
    M: { short: 'L ring', who: 'Left ring finger', how: 'Pushes the bottom of the middle slice away from you.', avoid: SLICE },
    "M'": { short: 'L ring', who: 'Left ring finger', how: 'Pulls the bottom of the middle slice towards you.', avoid: SLICE },
    M2: { short: 'L ring ×2', who: 'Left ring finger', how: 'Two quick pulls from underneath.', avoid: SLICE },
    E: { short: 'L middle', who: 'Left middle finger', how: "Pulls the middle layer's back-left edge towards you.", avoid: 'Using the whole hand.' },
    "E'": { short: 'R middle', who: 'Right middle finger', how: "Pulls the middle layer's back-right edge towards you.", avoid: 'Using the whole hand.' },
    E2: { short: 'L middle ×2', who: 'Left middle finger', how: 'Two pulls, one straight after the other.', avoid: 'Using the whole hand.' },
    S: { short: 'R index', who: 'Right index finger', how: "Pulls the slice's top-right edge down.", avoid: 'Using the whole hand.' },
    "S'": { short: 'L index', who: 'Left index finger', how: "Pulls the slice's top-left edge down.", avoid: 'Using the whole hand.' },
    S2: { short: 'R index ×2', who: 'Right index finger', how: 'Two pulls, one straight after the other.', avoid: 'Using the whole hand.' },
    x: { short: 'both hands', who: 'Both hands', how: 'The whole cube tips away from you.', avoid: ROTATE },
    "x'": { short: 'both hands', who: 'Both hands', how: 'The whole cube tips towards you.', avoid: ROTATE },
  };
  ['x2', 'y', "y'", 'y2', 'z', "z'", 'z2'].forEach((m) => (T[m] = { short: 'both hands', who: 'Both hands', how: 'The whole cube turns.', avoid: ROTATE }));
  ['R', 'L', 'U', 'F', 'D', 'B'].forEach((f) =>
    ['', "'", '2'].forEach((s) => (T[f.toLowerCase() + s] = Object.assign({}, T[f + s], { how: T[f + s].how.replace(/\.$/, '') + ', taking the layer behind it too.' })))
  );
  const of = (label) => T[label] || null;
  // the label that goes under a move; Settings › Show finger labels hides every one of them at once (html.ll-nofingers)
  const tag = (label) => (T[label] ? '<small class="ll-finger">' + esc(T[label].short) + '</small>' : '');
  return { of, tag };
})();
