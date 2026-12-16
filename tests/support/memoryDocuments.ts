/**
 * The parts of expo-file-system the stores use, over files in memory. A test mocks the module
 * with this one and reads or arranges the files through `documents`:
 *
 *     jest.mock('expo-file-system', () => jest.requireActual('../support/memoryDocuments'));
 */

/** The files, by their path, to their text or bytes. */
export const documents = new Map<string, string | Uint8Array>();

/** Paths whose next write fails half way, as when the system ends the app while it saves. */
export const writesCutShort = new Set<string>();

/** The folders made, by their path. */
const folders = new Set<string>();

type PathPart = string | File | Directory;

const joined = (parts: readonly PathPart[]): string =>
  parts.map((part) => (typeof part === 'string' ? part : part.path)).join('/');

export class Directory {
  readonly path: string;

  constructor(...parts: PathPart[]) {
    this.path = joined(parts);
  }

  get exists(): boolean {
    return folders.has(this.path);
  }

  create(): void {
    folders.add(this.path);
  }

  list(): File[] {
    return [...documents.keys()]
      .filter(
        (path) =>
          path.startsWith(`${this.path}/`) && !path.slice(this.path.length + 1).includes('/'),
      )
      .map((path) => new File(path));
  }

  delete(): void {
    folders.delete(this.path);
    for (const path of [...documents.keys()]) {
      if (path.startsWith(`${this.path}/`)) documents.delete(path);
    }
  }
}

export const Paths = { document: new Directory('documents') };
folders.add(Paths.document.path);

export class File {
  readonly path: string;

  constructor(...parts: PathPart[]) {
    this.path = joined(parts);
  }

  get name(): string {
    return this.path.slice(this.path.lastIndexOf('/') + 1);
  }

  get uri(): string {
    return `file:///${this.path}`;
  }

  get exists(): boolean {
    return documents.has(this.path);
  }

  create({ overwrite = false }: { overwrite?: boolean } = {}): void {
    if (this.exists && !overwrite) throw new Error(`${this.path} already exists.`);
    const folder = this.path.slice(0, this.path.lastIndexOf('/'));
    if (!folders.has(folder)) throw new Error(`There is no folder ${folder}.`);
    documents.set(this.path, '');
  }

  async text(): Promise<string> {
    const content = documents.get(this.path);
    if (typeof content !== 'string') throw new Error(`${this.path} holds no text.`);
    return content;
  }

  async write(content: string | Uint8Array): Promise<void> {
    if (writesCutShort.delete(this.path)) {
      documents.set(this.path, content.slice(0, content.length / 2));
      throw new Error(`The write to ${this.path} was cut short.`);
    }
    documents.set(this.path, content);
  }

  async move(
    destination: File,
    { overwrite = false }: { overwrite?: boolean } = {},
  ): Promise<void> {
    if (destination.exists && !overwrite) throw new Error(`${destination.path} already exists.`);
    const content = documents.get(this.path);
    if (content === undefined) throw new Error(`${this.path} does not exist.`);
    documents.set(destination.path, content);
    documents.delete(this.path);
  }

  delete(): void {
    documents.delete(this.path);
  }
}

/** Empties the documents, for a test's afterEach. */
export const clearDocuments = (): void => {
  documents.clear();
  writesCutShort.clear();
  folders.clear();
  folders.add(Paths.document.path);
};
