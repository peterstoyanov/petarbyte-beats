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

  get name(): string {
    return this.path.slice(this.path.lastIndexOf('/') + 1);
  }

  get exists(): boolean {
    return folders.has(this.path);
  }

  /** Makes the folder and every folder it is in, as `intermediates: true` does. */
  create(): void {
    const parts = this.path.split('/');
    parts.forEach((_, index) => folders.add(parts.slice(0, index + 1).join('/')));
  }

  /** The files and folders directly in this folder. */
  list(): (File | Directory)[] {
    const isChild = (path: string) =>
      path.startsWith(`${this.path}/`) && !path.slice(this.path.length + 1).includes('/');
    return [
      ...[...folders].filter(isChild).map((path) => new Directory(path)),
      ...[...documents.keys()].filter(isChild).map((path) => new File(path)),
    ];
  }

  delete(): void {
    folders.delete(this.path);
    for (const path of [...folders]) {
      if (path.startsWith(`${this.path}/`)) folders.delete(path);
    }
    for (const path of [...documents.keys()]) {
      if (path.startsWith(`${this.path}/`)) documents.delete(path);
    }
  }
}

export const Paths = { document: new Directory('documents'), cache: new Directory('cache') };
folders.add(Paths.document.path);
folders.add(Paths.cache.path);

/** The answer the file picker gives next: a file at a path, or undefined when cancelled. */
export const picker: { next: string | undefined } = { next: undefined };

export const FileMode = { ReadOnly: 'r' } as const;

/** A file opened for reading, its place moved by offset, as expo-file-system's FileHandle. */
export class FileHandle {
  offset = 0;
  isOpen = true;

  constructor(private readonly bytes: Uint8Array) {}

  readBytes(length: number): Uint8Array {
    if (!this.isOpen) throw new Error('The file is closed.');
    const read = this.bytes.slice(this.offset, this.offset + length);
    this.offset += read.length;
    return read;
  }

  close(): void {
    this.isOpen = false;
  }
}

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

  get size(): number {
    return this.bytes().length;
  }

  /** Opens the system's file picker, which gives the file `picker.next` names. */
  static async pickFileAsync(
    _options?: object,
  ): Promise<{ canceled: true; result: null } | { canceled: false; result: File }> {
    const path = picker.next;
    return path === undefined
      ? { canceled: true, result: null }
      : { canceled: false, result: new File(path) };
  }

  async copy(destination: File): Promise<void> {
    const content = documents.get(this.path);
    if (content === undefined) throw new Error(`${this.path} does not exist.`);
    documents.set(destination.path, content);
  }

  open(_mode?: string): FileHandle {
    return new FileHandle(this.bytes());
  }

  private bytes(): Uint8Array {
    const content = documents.get(this.path);
    if (content === undefined) throw new Error(`${this.path} does not exist.`);
    return typeof content === 'string' ? new TextEncoder().encode(content) : content;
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
  folders.add(Paths.cache.path);
  picker.next = undefined;
};
