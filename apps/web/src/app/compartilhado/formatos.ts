/** '+5549999999999' → '(49) 99999-9999' */
export function formatarTelefone(telefone: string): string {
  return telefone.replace(/^\+55(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3');
}

/** '1995-05-10' → '10/05/1995'. Sem passar por Date, que mudaria o dia pelo fuso. */
export function formatarData(data: string): string {
  return data.split('-').reverse().join('/');
}

/** 178 → '1,78' */
export function formatarAltura(centimetros: number): string {
  return (centimetros / 100).toFixed(2).replace('.', ',');
}
