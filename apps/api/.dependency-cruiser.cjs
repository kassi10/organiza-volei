/** Os testes ficam ao lado do código, mas podem usar os fakes de test/. */
const TESTES = '\\.spec\\.ts$';

/**
 * Regra de arquitetura (documento 14, seção 5.13): a dependência sempre aponta para dentro,
 * adaptadores → aplicação → domínio.
 *
 * @type {import('dependency-cruiser').IConfiguration}
 */
module.exports = {
  forbidden: [
    {
      name: 'dominio-isolado',
      comment: 'O domínio não importa nada de fora: nem pacotes npm, nem módulos do Node.',
      severity: 'error',
      from: { path: '^src/dominio/', pathNot: TESTES },
      to: { pathNot: '^src/dominio/' },
    },
    {
      name: 'aplicacao-sem-infra',
      comment: 'A aplicação só importa do domínio e dela mesma.',
      severity: 'error',
      from: { path: '^src/aplicacao/', pathNot: TESTES },
      to: { pathNot: '^src/(dominio|aplicacao)/' },
    },
    {
      name: 'sem-ciclos',
      comment: 'Nenhuma dependência circular.',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
  ],
  options: {
    tsConfig: { fileName: 'tsconfig.json' },
    tsPreCompilationDeps: true,
    doNotFollow: { path: 'node_modules' },
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default', 'types'],
    },
  },
};
