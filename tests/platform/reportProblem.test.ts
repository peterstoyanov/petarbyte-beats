import { describe, expect, it, jest } from '@jest/globals';

import { reportProblem } from '@/platform/reportProblem';

describe('reportProblem', () => {
  it('passes the message and the error on to the console, for the device log and LogBox', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const error = new Error('disk full');

    reportProblem('The song could not be saved.', error);

    expect(warn).toHaveBeenCalledWith('The song could not be saved.', error);
    warn.mockRestore();
  });
});
