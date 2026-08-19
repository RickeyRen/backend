import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const readProjectFile = (path) => readFileSync(join(root, path), 'utf8');

describe('Surge subscription rendering', () => {
    it('declares Surge as a first-class subscription response type', () => {
        const requestTypes = readProjectFile(
            'libs/contract/constants/subscription-template/template-type/request-template-type.constant.ts',
        );
        const templateTypes = readProjectFile(
            'libs/contract/constants/subscription-template/template-type/template-type.constant.ts',
        );
        const responseTypes = readProjectFile(
            'libs/contract/constants/response-rules/response-rules.contants.ts',
        );
        const matcher = readProjectFile(
            'src/modules/subscription-response-rules/services/response-rules-matcher.service.ts',
        );
        const renderer = readProjectFile(
            'src/modules/subscription-template/render-templates.service.ts',
        );

        assert.match(requestTypes, /SURGE:\s*'surge'/);
        assert.match(templateTypes, /SURGE:\s*'SURGE'/);
        assert.match(responseTypes, /RESPONSE_RULES_RESPONSE_TYPES\.SURGE/);
        assert.match(matcher, /REQUEST_TEMPLATE_TYPE\.SURGE/);
        assert.match(matcher, /SUBSCRIPTION_TEMPLATE_TYPE\.SURGE/);
        assert.match(renderer, /case 'SURGE':/);
        assert.match(renderer, /surgeGeneratorService\.generateConfig/);
    });

    it('generates supported proxies and a usable default policy group', () => {
        const generator = readProjectFile(
            'src/modules/subscription-template/generators/surge.generator.service.ts',
        );
        const generatorIndex = readProjectFile(
            'src/modules/subscription-template/generators/index.ts',
        );
        const configTypes = readProjectFile(
            'src/modules/subscription-template/constants/config-types.ts',
        );
        const defaultTemplates = readProjectFile(
            'src/modules/subscription-template/constants/default-templates.ts',
        );

        assert.match(generator, /class SurgeGeneratorService/);
        assert.match(generator, /renderSurgeTemplate/);
        assert.match(defaultTemplates, /\[Proxy\]/);
        assert.match(defaultTemplates, /\[Proxy Group\]/);
        assert.match(defaultTemplates, /\[Rule\]/);
        assert.match(defaultTemplates, /REMNAWAVE_PROXY_LINES/);
        assert.match(defaultTemplates, /REMNAWAVE_PROXY_NAMES/);
        assert.match(generator, /case 'trojan':/);
        assert.match(generator, /case 'shadowsocks':/);
        assert.match(generator, /case 'ws':/);
        assert.match(generatorIndex, /SurgeGeneratorService/);
        assert.match(configTypes, /RESPONSE_RULES_RESPONSE_TYPES\.SURGE/);
    });

    it('resolves the node multiplier placeholder before deduplicating remarks', () => {
        const hostEntity = readProjectFile(
            'src/modules/hosts/entities/host-with-inbound-tag.entity.ts',
        );
        const repository = readProjectFile('src/modules/hosts/repositories/hosts.repository.ts');
        const resolver = readProjectFile(
            'src/modules/subscription-template/resolve-proxy/resolve-proxy-config.service.ts',
        );

        assert.match(hostEntity, /consumptionMultiplier/);
        assert.match(repository, /nodes\.consumption_multiplier/);
        assert.match(resolver, /fromNano\(host\.consumptionMultiplier \?\? 1000000000n\)/);
        assert.match(resolver, /replace\(\/\\\{\\\{NODE_MULTIPLIER\\\}\\\}\/g, multiplier\)/);
        assert.match(resolver, /this\.formatHostRemark\(/);
    });
});
