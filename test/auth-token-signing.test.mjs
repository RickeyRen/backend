import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));

const readProjectFile = (path) => readFileSync(join(root, path), 'utf8');

describe('auth command token signing', () => {
    for (const handler of ['sign-api-token', 'sign-ott-token']) {
        it(`${handler} pins the validated APP_SECRET`, () => {
            const source = readProjectFile(
                `src/modules/auth/commands/${handler}/${handler}.handler.ts`,
            );

            assert.match(source, /TypedConfigService/);
            assert.match(source, /getOrThrow\(["']APP_SECRET["']\)/);
            assert.match(source, /secret:\s*this\.appSecret/);
        });
    }
});
