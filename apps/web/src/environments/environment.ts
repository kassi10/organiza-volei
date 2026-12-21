// No build de produção, o Angular troca este arquivo pelo environment.prod.ts (angular.json).
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000',
  // O mesmo do environment.prod.ts. Vazio, o site não mostra o botão do Google.
  googleClientId: '879863103749-l06acmlo5eq3vdf9smacaguj8a89o8nd.apps.googleusercontent.com',
};
