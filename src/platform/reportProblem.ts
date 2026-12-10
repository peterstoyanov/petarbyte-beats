/**
 * Tells developers about a failure the user can carry on past: a file that could not be read, a
 * sound that could not play, a page that would not open. The user has already been told, or has no
 * need to be, so nothing here reaches the screen.
 *
 * Every such failure goes through here, so crash reporting can be added in one place without
 * touching the code that fails.
 */
export const reportProblem = (message: string, error: unknown): void => {
  // The one place the app writes to the console: device logs in a release build, LogBox in development.
  // eslint-disable-next-line no-console
  console.warn(message, error);
};
