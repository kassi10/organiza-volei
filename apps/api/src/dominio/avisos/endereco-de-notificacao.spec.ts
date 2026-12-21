import { ehEnderecoDeNotificacao } from './endereco-de-notificacao.js';

describe('ehEnderecoDeNotificacao', () => {
  it.each([
    'https://fcm.googleapis.com/fcm/send/abc:APA91b_x-y',
    'https://updates.push.services.mozilla.com/wpush/v2/gAAAA',
    'https://web.push.apple.com/QGx-y_z',
    'https://wns2-par02p.notify.windows.com/w/?token=BQYAAAD%2f',
  ])('aceita o serviço do navegador: %s', (endereco) => {
    expect(ehEnderecoDeNotificacao(endereco)).toBe(true);
  });

  it.each([
    ['outro site', 'https://exemplo.com/fcm'],
    ['a rede do servidor', 'https://169.254.169.254/latest/meta-data'],
    ['sem criptografia', 'http://fcm.googleapis.com/fcm/send/abc'],
    ['com porta', 'https://fcm.googleapis.com:8443/fcm/send/abc'],
    ['com a porta padrão escrita', 'https://fcm.googleapis.com:443/fcm/send/abc'],
    ['com usuário', 'https://ana@fcm.googleapis.com/fcm/send/abc'],
    ['serviço como usuário de outro site', 'https://fcm.googleapis.com@exemplo.com/abc'],
    ['serviço no começo de outro site', 'https://fcm.googleapis.com.exemplo.com/abc'],
    ['serviço no fim de outro site', 'https://falsofcm.googleapis.com/abc'],
    ['final parecido', 'https://falsopush.apple.com/abc'],
    ['barra invertida', 'https://fcm.googleapis.com\\@exemplo.com/abc'],
    ['espaço no começo', ' https://fcm.googleapis.com/fcm/send/abc'],
    ['maiúsculas', 'https://FCM.googleapis.com/fcm/send/abc'],
    ['nem é um endereço', 'abc'],
    ['vazio', ''],
    ['longo demais', `https://fcm.googleapis.com/fcm/send/${'a'.repeat(2000)}`],
  ])('recusa %s', (_, endereco) => {
    expect(ehEnderecoDeNotificacao(endereco)).toBe(false);
  });
});
