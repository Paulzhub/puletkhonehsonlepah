/* The web app address of the script in the Google Sheet (see google-sheet/Code.gs).
   It is public by design: it can only read wishes, add one, and delete one with its secret key.
   While it is empty, the form says wishes are not open yet. */
window.SITE = {
  sheetUrl: 'https://script.google.com/macros/s/AKfycbz6DKJI0e9T6tqJOMjlrly8YfOLS_3GizDDHMEtteXYVY32KCEoN1nCnclBhUL1gJwUJw/exec',
  /* The occasion on the home page. Its wishes go to their own tab in the sheet: new-year-2027 is kept in "New Year 2027". */
  event: 'new-year-2027',
  /* The two years on the loading screen, and the moment the new one begins, by the clock on the phone */
  years: ['2026', '2027'], turns: [2027, 0, 1],
  /* The song behind the page: a sound file in this folder, such as 'song.mp3'. Only a recording the family made or may use. Empty means no song. */
  music: '',
  /* What people read when they find the golden lantern. Change the words between the quotes. */
  goldenMessage: 'You found it! Whatever 2027 brings, from our youngest to our eldest, you are loved and you belong to this family. Happy New Year from all of us.',
};
