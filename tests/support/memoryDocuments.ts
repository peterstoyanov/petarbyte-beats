/**
 * The parts of expo-file-system the stores use, over files in memory. A test mocks the module
 * with this one and reads or arranges the files through `documents`:
 *
 *     jest.mock('expo-file-system', () => jest.requireActual('../support/memoryDocuments'));
 */

/** The files, by their path, to their text. */
export const documents = new Map<string, string>();

/** Paths whose next write fails half way, as when the system ends the app while it saves. */
export const writesCutShort = new Set<string>();

export const Paths = { document: 'documents' };

export class File {
  private readonly path: string;

  constructor(directory: string, name: string) {
    this.path = `${directory}/${name}`;
  }

  get exists(): boolean {
    return documents.has(this.path);
  }

  create({ overwrite = false }: { overwrite?: boolean } = {}): void {
    if (this.exists && !overwrite) throw new Error(`${this.path} already exists.`);
    documents.set(this.path, '');
  }

  async text(): Promise<string> {
    const text = documents.get(this.path);
    if (text === undefined) throw new Error(`${this.path} does not exist.`);
    return text;
  }

  async write(text: string): Promise<void> {
    if (writesCutShort.delete(this.path)) {
      documents.set(this.path, text.slice(0, text.length / 2));
      throw new Error(`The write to ${this.path} was cut short.`);
    }
    documents.set(this.path, text);
  }

  async move(
    destination: File,
    { overwrite = false }: { overwrite?: boolean } = {},
  ): Promise<void> {
    if (destination.exists && !overwrite) throw new Error(`${destination.path} already exists.`);
    documents.set(destination.path, await this.text());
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
};
