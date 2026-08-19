import { Injectable, Logger } from '@nestjs/common';

import { SubscriptionTemplateService } from '@modules/subscription-template/subscription-template.service';

import { ResolvedProxyConfig } from '../resolve-proxy/interfaces';
import { renderSurgeTemplate } from './surge-template.renderer';

type SurgeParam = [string, boolean | number | string | null | undefined];

@Injectable()
export class SurgeGeneratorService {
    private readonly logger = new Logger(SurgeGeneratorService.name);

    constructor(private readonly subscriptionTemplateService: SubscriptionTemplateService) {}

    public async generateConfig(
        hosts: ResolvedProxyConfig[],
        overrideTemplateName?: string,
    ): Promise<string> {
        try {
            const proxies = hosts.flatMap((host) => {
                if (host.metadata.isHidden) return [];
                if (host.metadata.excludeFromSubscriptionTypes.includes('SURGE')) return [];

                const proxy = this.buildProxy(host);
                return proxy ? [proxy] : [];
            });

            if (proxies.length === 0) return '';

            const template = await this.subscriptionTemplateService.getCachedTextTemplateByType(
                'SURGE',
                overrideTemplateName,
            );

            return renderSurgeTemplate(
                template,
                proxies.map((proxy) => proxy.line),
                proxies.map((proxy) => proxy.name),
            );
        } catch (error) {
            this.logger.error('Error generating Surge config:', error);
            return '';
        }
    }

    private buildProxy(host: ResolvedProxyConfig): null | { line: string; name: string } {
        const name = this.sanitizeName(host.finalRemark);

        switch (host.protocol) {
            case 'trojan':
                if (host.security !== 'tls') return null;
                if (!['tcp', 'ws', 'httpupgrade'].includes(host.transport)) return null;

                return {
                    name,
                    line: this.buildLine(name, 'trojan', host, [
                        ['password', host.protocolOptions.password],
                        ...this.buildTlsParams(host),
                        ...this.buildTransportParams(host),
                    ]),
                };

            case 'shadowsocks':
                if (host.security !== 'none' || host.transport !== 'tcp') return null;

                return {
                    name,
                    line: this.buildLine(name, 'ss', host, [
                        ['encrypt-method', host.protocolOptions.method],
                        ['password', host.protocolOptions.password],
                    ]),
                };

            default:
                return null;
        }
    }

    private buildLine(
        name: string,
        type: string,
        host: ResolvedProxyConfig,
        protocolParams: SurgeParam[],
    ): string {
        const params: SurgeParam[] = [...protocolParams, ['udp-relay', true], ['tfo', true]];

        return [
            `${name} = ${type}`,
            this.escapeValue(host.address),
            host.port.toString(),
            ...params
                .filter(([, value]) => value !== null && value !== undefined && value !== '')
                .map(([key, value]) => `${key}=${this.escapeValue(String(value))}`),
        ].join(', ');
    }

    private buildTlsParams(
        host: Extract<ResolvedProxyConfig, { protocol: 'trojan'; security: 'tls' }>,
    ): SurgeParam[] {
        return [
            ['sni', host.securityOptions.serverName],
            ['server-cert-fingerprint-sha256', host.securityOptions.pinnedPeerCertSha256],
            ['alpn', host.securityOptions.alpn],
        ];
    }

    private buildTransportParams(
        host: Extract<ResolvedProxyConfig, { protocol: 'trojan' }>,
    ): SurgeParam[] {
        switch (host.transport) {
            case 'ws':
            case 'httpupgrade':
                return [
                    ['ws', true],
                    ['ws-path', host.transportOptions.path],
                    ['ws-headers', this.buildWsHeaders(host.transportOptions)],
                ];
            case 'tcp':
            default:
                return [];
        }
    }

    private buildWsHeaders(options: {
        headers: Record<string, string> | null;
        host: string | null;
    }): string | null {
        const headers = { ...options.headers };
        if (options.host) headers.Host = options.host;

        const values = Object.entries(headers)
            .filter(([key, value]) => key && value)
            .map(
                ([key, value]) => `${this.escapeHeaderValue(key)}:${this.escapeHeaderValue(value)}`,
            );

        return values.length > 0 ? values.join('|') : null;
    }

    private sanitizeName(name: string): string {
        return (
            name
                .replace(/[\r\n=,]/g, ' ')
                .replace(/\s+/g, ' ')
                .trim() || 'Proxy'
        );
    }

    private escapeHeaderValue(value: string): string {
        return value.replace(/[\r\n,|]/g, ' ').trim();
    }

    private escapeValue(value: string): string {
        return value.replace(/[\r\n,]/g, ' ').trim();
    }
}
