export const SURGE_PROXY_LINES_PLACEHOLDER = '{{ REMNAWAVE_PROXY_LINES }}';
export const SURGE_PROXY_NAMES_PLACEHOLDER = '{{ REMNAWAVE_PROXY_NAMES }}';

const countOccurrences = (value: string, search: string): number => value.split(search).length - 1;

export const validateSurgeTemplate = (template: string): boolean => {
    if (template.trim().length === 0) return false;

    return (
        countOccurrences(template, SURGE_PROXY_LINES_PLACEHOLDER) === 1 &&
        countOccurrences(template, SURGE_PROXY_NAMES_PLACEHOLDER) >= 1
    );
};

export const renderSurgeTemplate = (
    template: string,
    proxyLines: string[],
    proxyNames: string[],
): string => {
    if (!validateSurgeTemplate(template)) {
        throw new Error('Surge template is missing required managed placeholders');
    }

    return template
        .replace(SURGE_PROXY_LINES_PLACEHOLDER, proxyLines.join('\n'))
        .replaceAll(SURGE_PROXY_NAMES_PLACEHOLDER, proxyNames.join(', '));
};
