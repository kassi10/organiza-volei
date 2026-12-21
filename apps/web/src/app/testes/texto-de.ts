/** O texto como se lê na tela: cada pedaço separado por um espaço. */
export function textoDe(elemento: Element): string {
  const pedacos: string[] = [];
  const nos = document.createTreeWalker(elemento, NodeFilter.SHOW_TEXT);
  while (nos.nextNode()) {
    pedacos.push(nos.currentNode.textContent!.replace(/\s+/g, ' ').trim());
  }
  return pedacos.filter(Boolean).join(' ');
}
