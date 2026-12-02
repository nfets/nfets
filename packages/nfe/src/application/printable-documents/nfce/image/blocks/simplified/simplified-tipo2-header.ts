import type { ReceiptBlock } from '../../receipt';
import type { DanfceImageBlockContext } from '../block';
import { HeaderBlock } from '../header';

export class SimplificadoTipo2HeaderBlock extends HeaderBlock {
  public override build(context: DanfceImageBlockContext): ReceiptBlock[] {
    return [
      ...super
        .build(context)
        .filter(
          (block) =>
            block.kind !== 'text' ||
            (block.text !==
              'Documento Auxiliar da Nota Fiscal de Consumidor Eletrônica' &&
              block.text !== 'Não permite aproveitamento de crédito de ICMS'),
        ),
      this.text('DANFE Simplificado - Tipo 2', 'center', 18, true),
    ];
  }
}
