// How many ems wide each nameplate runs, set in `.nameplate`. The CSS divides
// the column by it, so the line fills the column from the first paint, before
// the script or the font arrives. Re-measure if the words or the font change.
export const NAME_EMS = 5.245; // Zaki Amin Ahmad
export const EMAIL_EMS = 7.205; // zakiiaminn@gmail.com

// The front page's column: 1240px with 20 to 24px gutters.
// It lives here rather than in Nav.jsx so a page can share it without loading
// Nav's analytics (the 404 page sends no events).
export const PAGE = 'mx-auto w-full max-w-[1240px] px-5 sm:px-6';
