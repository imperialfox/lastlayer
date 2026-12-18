/* Lastlayer · parts.settings.js (0.1.0, Q01)
   The parts kit's settings for Lastlayer: one line per decision (D-numbers from the wireframe and flow notes, listed in
   MAINTAINING.md › Decisions), with its ID in a comment, so searching a decision's ID finds its line.
   The kit itself (js/parts-kit.js, css/parts-kit.css) is a pinned copy of imperialfox/parts-kit 1.4.0 (b4f7b78), never
   edited here (tools/parts-kit/, MAINTAINING › Parts kit). The kit leads (D07, D20): its springs, speed and Reduce
   Motion are Lastlayer's, with no differences. A difference would get its own line with a decision ID; there are none,
   and tests/test_parts.py checks Parts.differences() is empty. */
Parts.settings({
  app: 'Lastlayer',
  root: '#layer', // not a decision: the kit's overlays go in #layer, above the app
  motion: 'kit', // D07, D20 every part takes its motion and curves from the kit, with no drifting
  springs: {}, // D20 no springs of Lastlayer's own; the cube turn (Q05) uses the kit's gentle spring
  tabBar: { fold: false, searchGap: 8 }, // D09, D10 the tab bar never folds; its trailing circle is Settings, not search
  segmented: { style: 'gallery' }, // D13 the level picker is the kit's segmented control (23)
  row: { press: 'highlight' }, // D02, D05 widgets are list rows laid out as tiles (35), highlighting while pressed
  choices: 'actionSheet', // the kit's default; no choice lists yet
  confirm: 'alert', // the kit's default: a yes or no question is an alert
  sheet: {
    withStops: [],
    growsToFull: [],
    fullScreen: [], // D25 the first open question (Q04) will be the kit's full-screen cover (43)
    dragShrink: false,
    glass: 'strong',
  },
  menu: { submenus: [] },
  glass: { appear: [] },
  press: { glint: [] },
  timing: { hold: 700, lift: 200, toast: 3000 }, // D11 holding a widget for 700 ms shows its explanation
  own: {
    homeHeader: false, // D01 Home has no date line and no large title
    bigButtons: 'mid-solve', // D06, D17 controls used mid-solve are big, so a hand holding a cube can't miss them
    buttons: 'boxy', // D23 main buttons are rounded rectangles with --r-medium corners
    transport: 'tiles', // D24 Back and Play on the guided step are widget tiles
    tapZones: 'screen', // D18, D19, D21 the guided step's whole-screen tap zones, kit values only
  },
});
