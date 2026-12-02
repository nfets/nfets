import type { ReceiptBlock } from '../../receipt';
import type { DanfceImageBlock, DanfceImageBlockContext } from '../block';
import { SimplificadoMarkup } from './simplified-markup';

export class SimplificadoAccessKeyBlock
  extends SimplificadoMarkup
  implements DanfceImageBlock
{
  public build(context: DanfceImageBlockContext): ReceiptBlock[] {
    const { infNFe } = context.data;
    const key = (infNFe.$.Id?.substring(3) ?? '')
      .replace(/(.{4})/g, '$1 ')
      .trim();
    const protocol = context.prot?.infProt;
    return [
      this.text('CHAVE DE ACESSO', 'center', 18, true),
      this.text(key, 'center', 16, false),
      this.text('Protocolo de Autorização', 'center', 18, true),
      this.text(
        protocol
          ? `${protocol.nProt} ${this.when(protocol.dhRecbto, infNFe.ide.cUF)}`
          : 'Pendente de autorização',
        'center',
        16,
        false,
      ),
    ];
  }
}
