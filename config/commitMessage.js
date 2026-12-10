/**
 * Checks commit messages against Conventional Commits as CONTRIBUTING.md describes them. The
 * commit-msg hook checks each commit as it is made, and CI checks every commit of a pull request,
 * so a commit made without the hook cannot slip through.
 *
 *   node config/commitMessage.js <file>          the hook: checks the message git wrote to <file>
 *   node config/commitMessage.js --range <a..b>  CI: checks every commit in the range
 */
const { execFileSync } = require('node:child_process');
const { readFileSync } = require('node:fs');

const TYPES = [
  'feat',
  'fix',
  'refactor',
  'test',
  'docs',
  'chore',
  'ci',
  'build',
  'perf',
  'style',
  'revert',
];
const MAX_SUBJECT_LENGTH = 100;

/** type(scope)!: summary, the summary starting lowercase and ending without a period. */
const SUBJECT = new RegExp(`^(${TYPES.join('|')})(\\([a-z0-9-]+\\))?!?: [a-z0-9\`"].*[^.\\s]$`);

/** Subjects git and GitHub write themselves. */
const GENERATED = /^(Merge (pull request|branch|remote-tracking branch) |Revert ")/;

/** What is wrong with a commit message, or undefined if nothing is. */
const commitMessageProblem = (message) => {
  const subject = message.split('\n', 1)[0] ?? '';
  if (GENERATED.test(subject)) return undefined;
  if (subject.length > MAX_SUBJECT_LENGTH) {
    return `The subject is ${subject.length} characters; keep it to ${MAX_SUBJECT_LENGTH}.`;
  }
  if (!SUBJECT.test(subject)) {
    return `"${subject}" is not "<type>: <summary>". Types: ${TYPES.join(', ')}. The summary starts lowercase and ends without a period.`;
  }
  return undefined;
};

/** The message git is about to commit, without the comment lines it adds for the editor. */
const messageInFile = (path) =>
  readFileSync(path, 'utf8')
    .split('\n')
    .filter((line) => !line.startsWith('#'))
    .join('\n')
    .trim();

/** Each commit in a range, as its short hash and its full message. */
const commitsIn = (range) =>
  execFileSync('git', ['log', '--format=%h%x00%B%x01', range], { encoding: 'utf8' })
    .split('\x01')
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const [hash = '', message = ''] = entry.split('\0');
      return { hash, message };
    });

const main = (args) => {
  const problems =
    args[0] === '--range'
      ? commitsIn(args[1] ?? '').flatMap(({ hash, message }) => {
          const problem = commitMessageProblem(message);
          return problem === undefined ? [] : [`${hash}: ${problem}`];
        })
      : [commitMessageProblem(messageInFile(args[0] ?? ''))].filter(Boolean);
  for (const problem of problems) console.error(problem);
  if (problems.length > 0) {
    console.error('See CONTRIBUTING.md#commit-messages.');
    process.exitCode = 1;
  }
};

if (require.main === module) main(process.argv.slice(2));

module.exports = { commitMessageProblem };
