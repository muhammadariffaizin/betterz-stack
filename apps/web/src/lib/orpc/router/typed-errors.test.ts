import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const PLAIN_THROW = /throw new Error\(/;
const PATH_SEPARATOR = /[\\/]/;

/** The router and the shared oRPC code (schemas, middleware). */
const FOLDERS = ['.', '..'];

function sourceFiles(folder: string): string[] {
  const dir = fileURLToPath(new URL(`${folder}/`, import.meta.url));
  return readdirSync(dir)
    .filter((name) => name.endsWith('.ts') && !name.endsWith('.test.ts'))
    .map((name) => `${dir}${name}`);
}

describe('refusals', () => {
  // A plain Error reaches the client as a 500 "Internal server error": the
  // page can't show why, and the log can't tell a refusal from a crash.
  it('are thrown as ORPCError, never as a plain Error', () => {
    const offenders = FOLDERS.flatMap(sourceFiles).flatMap((file) =>
      readFileSync(file, 'utf-8')
        .split('\n')
        .flatMap((line, index) =>
          PLAIN_THROW.test(line)
            ? [`${file.split(PATH_SEPARATOR).at(-1)}:${index + 1}`]
            : []
        )
    );
    expect(offenders).toEqual([]);
  });
});
