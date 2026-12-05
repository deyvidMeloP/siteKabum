import { createApiBaseUrl } from './services/api-configuration';
import { environment } from '../environments/environment';
import { environment as development } from '../environments/environment.development';
import { environment as production } from '../environments/environment.production';
import { environment as testing } from '../environments/environment.test';

describe('Configuração da origem da API', () => {
  it('o builder de testes seleciona a origem não pública', () => {
    expect(environment.name).toBe('test');
    expect(environment.apiOrigin).toBe(testing.apiOrigin);
    expect(environment.apiOrigin).not.toBe(production.apiOrigin);
  });
  it('a configuração local permanece separada da publicada', () => {
    expect(development.apiOrigin).toBe('http://localhost:8080');
    expect(production.apiOrigin).toBe('https://apikabum.onrender.com');
    expect(production.production).toBeTrue();
    expect(development.production).toBeFalse();
  });
  for (const [origin, expected] of [
    ['http://localhost:8080/', 'http://localhost:8080/api'],
    ['https://api.test.invalid////', 'https://api.test.invalid/api'],
    [' https://api.test.invalid ', 'https://api.test.invalid/api']
  ]) {
    it('normaliza a origem ' + origin, () => expect(createApiBaseUrl(origin)).toBe(expected));
  }
  for (const origin of ['', '/api', 'ftp://api.invalid', 'https://user:fake@api.invalid', 'https://api.invalid/api', 'https://api.invalid?q=x', 'https://api.invalid#x', 'javascript:alert(1)']) {
    it('rejeita origem incompatível sem expor seu valor', () => expect(() => createApiBaseUrl(origin)).toThrowError('Origem da API inválida'));
  }
});
