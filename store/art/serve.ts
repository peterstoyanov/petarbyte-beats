import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createServer, type IncomingMessage, type Server } from 'node:http';
import { dirname } from 'node:path';

/** A file on disk, and the type it is served as. */
export type ServedFile = { readonly path: string; readonly type: string };

/**
 * Serves exactly these files on 127.0.0.1, at a free port: nothing else on the machine can be
 * asked for, and nothing outside it can ask. A page can put files back only at the paths given
 * for that, each written to its own place.
 */
export const serve = async ({
  files,
  uploads = {},
}: {
  readonly files: Readonly<Record<string, ServedFile>>;
  /** Where a file put at a path is written. */
  readonly uploads?: Readonly<Record<string, string>>;
}) => {
  const server: Server = createServer((request, response) => {
    const path = new URL(request.url ?? '/', 'http://127.0.0.1').pathname;
    const upload = request.method === 'PUT' ? uploads[path] : undefined;
    if (upload !== undefined) {
      save(request, upload).then(
        () => response.writeHead(204).end(),
        () => response.writeHead(500).end(),
      );
      return;
    }
    const file = request.method === 'GET' ? files[path] : undefined;
    if (file === undefined) {
      response.writeHead(404).end();
      return;
    }
    readFile(file.path).then(
      (body) => response.writeHead(200, { 'content-type': file.type }).end(body),
      () => response.writeHead(500).end(),
    );
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (address === null || typeof address === 'string') throw new Error('The server has no port.');
  return {
    url: `http://127.0.0.1:${address.port}`,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
};

const save = async (request: IncomingMessage, path: string) => {
  const chunks: Buffer[] = [];
  for await (const chunk of request) chunks.push(Buffer.from(chunk));
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, Buffer.concat(chunks));
};
