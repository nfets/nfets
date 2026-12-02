import type { ReceiptBlock } from '../../receipt';
import type { DanfceImageBlock, DanfceImageBlockContext } from '../block';
import { SimplificadoMarkup } from './simplified-markup';

export class SimplificadoEmitterBlock
  extends SimplificadoMarkup
  implements DanfceImageBlock
{
  public build(context: DanfceImageBlockContext): ReceiptBlock[] {
    const { emit } = context.data.infNFe;
    return [
      this.text(emit.xNome, 'center', 16, false),
      this.text(this.address(emit.enderEmit), 'center', 16, false),
      this.text(
        `${this.identification(emit.CNPJ, emit.CPF)}  IE: ${emit.IE}`,
        'center',
        16,
        false,
      ),
    ];
  }
}
