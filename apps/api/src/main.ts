import { NestFactory } from '@nestjs/core';
import { carregarConfiguracao } from './configuracao.js';
import { AppModule } from './modulos/app.module.js';

// Antes de tudo: com a configuração errada, a API nem chega a subir.
const configuracao = carregarConfiguracao(process.env);

const app = await NestFactory.create(AppModule);
app.enableCors({ origin: configuracao.origemDoSite });
app.enableShutdownHooks();
await app.listen(configuracao.porta);
