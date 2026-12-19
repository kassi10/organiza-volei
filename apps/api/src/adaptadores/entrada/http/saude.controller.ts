import { Controller, Get } from '@nestjs/common';
import type { RespostaSaude } from '@voleka/contratos';

@Controller('saude')
export class SaudeController {
  @Get()
  verificar(): RespostaSaude {
    return { ok: true };
  }
}
