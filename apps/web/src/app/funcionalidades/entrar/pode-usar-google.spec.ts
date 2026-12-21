import { podeUsarGoogle } from './pode-usar-google';

const CHROME_ANDROID =
  'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36';
const WEBVIEW_ANDROID =
  'Mozilla/5.0 (Linux; Android 15; SM-A556E; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/143.0.0.0 Mobile Safari/537.36';
const SAFARI_IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1';
const CHROME_IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/143.0.0.0 Mobile/15E148 Safari/604.1';
const WEBVIEW_IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148';
const CHROME_COMPUTADOR =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36';

describe('podeUsarGoogle', () => {
  it.each([
    ['Chrome no Android', CHROME_ANDROID, false, true],
    ['app na tela inicial do Android', CHROME_ANDROID, true, true],
    ['Safari no iPhone', SAFARI_IPHONE, false, true],
    ['Chrome no iPhone', CHROME_IPHONE, false, true],
    ['computador', CHROME_COMPUTADOR, false, true],
    ['app na tela inicial do iPhone', WEBVIEW_IPHONE, true, false],
    ['dentro de outro app no Android', WEBVIEW_ANDROID, false, false],
    ['dentro de outro app no iPhone', WEBVIEW_IPHONE, false, false],
    ['Instagram no Android', `${CHROME_ANDROID} Instagram 400.0.0.0 Android`, false, false],
    ['Instagram no iPhone', `${WEBVIEW_IPHONE} Instagram 400.0.0.0 (iPhone)`, false, false],
    ['Facebook no iPhone', `${SAFARI_IPHONE} [FBAN/FBIOS;FBAV/500.0.0.0]`, false, false],
  ])('%s', (_onde, userAgent, standalone, esperado) => {
    expect(podeUsarGoogle(userAgent, standalone)).toBe(esperado);
  });
});
