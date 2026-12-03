export function normalizeSearchText(value: string): string | undefined {
    if (value.length > 512) return undefined;
    const text = value.normalize('NFKC').replace(/[\p{White_Space}\uFEFF]+/gu, ' ').trim();
    if (/[\p{Cc}\p{Cf}\p{Cs}]/u.test(text) || [...text].length > 120 || text && text.split(' ').length > 8) return undefined;
    return text;
}
