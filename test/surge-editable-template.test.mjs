import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { describe, it } from 'node:test';
import ts from 'typescript';

const rendererSource = await readFile(
    new URL(
        '../src/modules/subscription-template/generators/surge-template.renderer.ts',
        import.meta.url,
    ),
    'utf8',
);
const rendererJavaScript = ts.transpileModule(rendererSource, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const renderer = await import(
    `data:text/javascript;base64,${Buffer.from(rendererJavaScript).toString('base64')}`
);
const {
    SURGE_PROXY_LINES_PLACEHOLDER,
    SURGE_PROXY_NAMES_PLACEHOLDER,
    renderSurgeTemplate,
    validateSurgeTemplate,
} = renderer;

const defaultTemplatesSource = await readFile(
    new URL('../src/modules/subscription-template/constants/default-templates.ts', import.meta.url),
    'utf8',
);
const seedSource = await readFile(
    new URL('../prisma/seed/seeders/4_seed-subscription-template.ts', import.meta.url),
    'utf8',
);
const serviceSource = await readFile(
    new URL(
        '../src/modules/subscription-template/subscription-template.service.ts',
        import.meta.url,
    ),
    'utf8',
);
const generatorSource = await readFile(
    new URL(
        '../src/modules/subscription-template/generators/surge.generator.service.ts',
        import.meta.url,
    ),
    'utf8',
);
const renderServiceSource = await readFile(
    new URL('../src/modules/subscription-template/render-templates.service.ts', import.meta.url),
    'utf8',
);

const template = `[General]
loglevel = notify

[Proxy]
${SURGE_PROXY_LINES_PLACEHOLDER}

[Proxy Group]
PROXY = select, ${SURGE_PROXY_NAMES_PLACEHOLDER}, DIRECT

[Rule]
FINAL,PROXY,dns-failed
`;

describe('editable Surge template rendering', () => {
    it('requires both managed placeholders and exactly one proxy-lines placeholder', () => {
        assert.equal(validateSurgeTemplate(template), true);
        assert.equal(
            validateSurgeTemplate(template.replace(SURGE_PROXY_LINES_PLACEHOLDER, '')),
            false,
        );
        assert.equal(
            validateSurgeTemplate(template.replace(SURGE_PROXY_NAMES_PLACEHOLDER, '')),
            false,
        );
        assert.equal(validateSurgeTemplate(`${template}\n${SURGE_PROXY_LINES_PLACEHOLDER}`), false);
    });

    it('injects sanitized proxy lines and names without changing surrounding Surge text', () => {
        const rendered = renderSurgeTemplate(
            template,
            [
                'Hong Kong = trojan, hk.example.com, 443, password=secret',
                'Los Angeles = ss, lax.example.com, 8443, encrypt-method=aes-256-gcm, password=secret',
            ],
            ['Hong Kong', 'Los Angeles'],
        );

        assert.match(rendered, /^\[General\]/);
        assert.match(rendered, /\[Proxy\]\nHong Kong = trojan/);
        assert.match(rendered, /\nLos Angeles = ss,/);
        assert.match(rendered, /PROXY = select, Hong Kong, Los Angeles, DIRECT/);
        assert.doesNotMatch(rendered, /REMNAWAVE_PROXY_(LINES|NAMES)/);
    });

    it('rejects rendering an invalid template instead of returning a broken config', () => {
        assert.throws(
            () => renderSurgeTemplate('[General]\nloglevel = notify', ['Proxy = ss'], ['Proxy']),
            /required managed placeholders/,
        );
    });
});

describe('editable Surge template backend wiring', () => {
    it('declares and seeds a default Surge text template', () => {
        assert.match(defaultTemplatesSource, /export const DEFAULT_TEMPLATE_SURGE/);
        assert.match(seedSource, /case SUBSCRIPTION_TEMPLATE_TYPE\.SURGE:/);
        assert.match(seedSource, /templateYaml: DEFAULT_TEMPLATE_SURGE/);
    });

    it('allows and validates Surge text templates through the template service', () => {
        assert.doesNotMatch(
            serviceSource,
            /templateType === 'XRAY_BASE64' \|\| templateType === 'SURGE'/,
        );
        assert.match(serviceSource, /case 'SURGE':/);
        assert.match(serviceSource, /validateSurgeTemplate/);
        assert.match(serviceSource, /getCachedTextTemplateByType/);
    });

    it('renders the response-rule-selected Surge template', () => {
        assert.match(generatorSource, /overrideTemplateName/);
        assert.match(generatorSource, /getCachedTextTemplateByType/);
        assert.match(generatorSource, /renderSurgeTemplate/);
        assert.match(
            renderServiceSource,
            /generateConfig\(\s*formattedHosts,\s*srrContext\.overrideTemplateName,?\s*\)/s,
        );
    });
});
