# Restaurar uma cópia do banco

A cópia é feita todo dia às 3h pelo workflow [Cópia do banco](../.github/workflows/copia-do-banco.yml) e fica guardada por 30 dias no GitHub. Só a chave privada `voleka-copia.chave`, que está no gerenciador de senhas do criador, abre o arquivo.

Você precisa do `gh`, do `age` e do Docker. Rode tudo na raiz do repositório.

1. **Baixe a cópia.** Escolha a execução na lista e use o número dela:

   ```bash
   gh run list --workflow copia-do-banco.yml
   gh run download <numero-da-execucao> --dir copia
   ```

2. **Abra o arquivo.** Salve a chave do gerenciador de senhas em `voleka-copia.chave` antes:

   ```bash
   age -d -i voleka-copia.chave -o voleka.dump copia/copia-*/voleka-*.dump.age
   ```

3. **Restaure no Postgres local.** Isto **apaga** o que estiver no banco local `voleka`:

   ```bash
   docker compose up -d --wait postgres
   docker compose exec -T postgres pg_restore --clean --if-exists --no-owner --no-privileges \
     --exit-on-error --username=voleka --dbname=voleka < voleka.dump
   ```

4. **Confira:**

   ```bash
   docker compose exec postgres psql -U voleka -c '\dt' -c 'select count(*) from tarefas_agendadas'
   ```

   A tabela `tarefas_agendadas` precisa aparecer.

5. **Apague os arquivos abertos.** Eles têm dados pessoais (documento 14, seção 5.9):

   ```bash
   rm -r copia voleka.dump voleka-copia.chave
   ```
