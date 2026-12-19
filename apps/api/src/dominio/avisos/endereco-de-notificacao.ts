/** Os serviços de notificação dos navegadores: Google, Mozilla, Apple e Microsoft. */
const SERVICOS = [
  /^fcm\.googleapis\.com$/,
  /\.push\.services\.mozilla\.com$/,
  /\.push\.apple\.com$/,
  /\.notify\.windows\.com$/,
];
const TAMANHO_MAXIMO = 2000;

/**
 * O endereço vem do celular, e é o servidor que o chama. Sem esta conferência, alguém faria o
 * servidor chamar qualquer site. Só aceita o endereço já escrito na forma padrão, para que ninguém
 * o leia de outro jeito depois.
 */
export function ehEnderecoDeNotificacao(endereco: string): boolean {
  if (endereco.length > TAMANHO_MAXIMO || !URL.canParse(endereco)) {
    return false;
  }
  const { href, protocol, port, username, password, hostname } = new URL(endereco);
  return (
    href === endereco &&
    protocol === 'https:' &&
    port + username + password === '' &&
    SERVICOS.some((servico) => servico.test(hostname))
  );
}
