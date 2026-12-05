import { DefaultUrlSerializer } from '@angular/router';
import { CatalogUrlSerializer } from './routing/catalog-route';

const specialNames = ['Produto com espaços', 'Câmera 東京 😀', 'Oferta 50%', 'Produto %20 literal', 'A & B + C #D ? E / F', "D'Ávila", 'Inválido %2G %E0%A4%A'];

describe('Contrato de nomes e serialização de rotas', () => {
  const serializer = new CatalogUrlSerializer();
  for (const name of specialNames) {
    it(`preserva o segmento original: ${name}`, () => {
      const tree = serializer.parse('/Product/' + encodeURIComponent(name));
      expect(tree.root.children['primary'].segments[1].path).toBe(name);
      expect(serializer.parse(serializer.serialize(tree)).root.children['primary'].segments[1].path).toBe(name);
    });
  }
  it('confirma que o serializador padrão decodifica uma única camada', () => {
    const tree = new DefaultUrlSerializer().parse('/Product/Produto%2520A');
    expect(tree.root.children['primary'].segments[1].path).toBe('Produto%20A');
  });
  for (const [url, value] of [['/Filter/Oferta%2050%', 'Oferta 50%'], ['/Product/%2G', '%2G'], ['/Product/%E0%A4%A', '%E0%A4%A']]) {
    it(`aceita percentuais malformados no endereço: ${url}`, () => {
      expect(serializer.parse(url).root.children['primary'].segments[1].path).toBe(value);
    });
  }
  it('preserva espaço válido antes de UTF-8 incompleto', () => {
    const tree = serializer.parse('/Product/Produto%20%E0%A4%A');
    expect(tree.root.children['primary'].segments[1].path).toBe('Produto %E0%A4%A');
  });
  it('preserva Unicode válido depois de um escape inválido', () => {
    const tree = serializer.parse('/Product/%2G%20%C3%A9');
    expect(tree.root.children['primary'].segments[1].path).toBe('%2G é');
  });
  it('preserva query, fragmento e escapes válidos', () => {
    const tree = serializer.parse('/Filter/Caf%C3%A9%20A?x=a%2Bb#se%C3%A7%C3%A3o');
    expect(tree.root.children['primary'].segments[1].path).toBe('Café A');
    expect(tree.queryParams['x']).toBe('a+b'); expect(tree.fragment).toBe('seção');
  });
  it('não modifica a serialização de rotas fora do catálogo', () => {
    expect(serializer.serialize(serializer.parse('/home?x=1#top'))).toBe('/home?x=1#top');
  });
});
