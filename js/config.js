/* The web app address of the script in the Google Sheet (see google-sheet/Code.gs).
   It is public by design: it can only read wishes, add one, and delete one with its secret key.
   While it is empty, the form says wishes are not open yet. */
window.SITE = {
  sheetUrl: 'https://script.google.com/macros/s/AKfycbz6DKJI0e9T6tqJOMjlrly8YfOLS_3GizDDHMEtteXYVY32KCEoN1nCnclBhUL1gJwUJw/exec',
  /* Messages left between occasions go to their own tab in the sheet: family-2027 is kept in "Family 2027". */
  event: 'family-2027',
  /* What people read when they find the golden lantern. Change the words between the quotes. */
  goldenMessage: 'You found it! From our youngest to our eldest, you are loved and you belong to this family, on every day of the year.',
};
