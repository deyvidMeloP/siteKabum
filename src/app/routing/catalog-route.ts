import { DefaultUrlSerializer, UrlTree } from '@angular/router';

function repairMalformedEscapes(value: string): string {
  return value.replace(/(?:%[0-9a-f]{2})+|%/gi, encoded => {
    const bytes = encoded.match(/%[0-9a-f]{2}|%/gi)!;
    let repaired = '';
    for (let index = 0; index < bytes.length;) {
      const byte = parseInt(bytes[index].slice(1), 16);
      const length = byte >= 0xc2 && byte <= 0xdf ? 2 : byte >= 0xe0 && byte <= 0xef ? 3 : byte >= 0xf0 && byte <= 0xf4 ? 4 : 1;
      const candidate = bytes.slice(index, index + length).join('');
      try {
        decodeURIComponent(candidate);
        repaired += candidate;
        index += length;
      } catch {
        repaired += bytes[index].replace('%', '%25');
        index++;
      }
    }
    return repaired;
  });
}

export class CatalogUrlSerializer extends DefaultUrlSerializer {
  override parse(url: string): UrlTree {
    if (!/^\/?(?:Filter|Product)(?:\/|$)/.test(url)) { return super.parse(url); }
    const boundary = url.search(/[?#]/);
    const pathname = boundary < 0 ? url : url.slice(0, boundary);
    const suffix = boundary < 0 ? '' : url.slice(boundary);
    const repaired = repairMalformedEscapes(pathname);
    return super.parse(repaired + suffix);
  }
}
