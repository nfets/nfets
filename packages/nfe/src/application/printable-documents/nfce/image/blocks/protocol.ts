import type { ReceiptBlock } from '../receipt';
import type { DanfceImageBlock, DanfceImageBlockContext } from './block';
import { ReceiptMarkup } from './markup';

export class ProtocolBlock extends ReceiptMarkup implements DanfceImageBlock {
  public build(context: DanfceImageBlockContext): ReceiptBlock[] {
    const { nNF, serie, dhEmi, cUF } = context.data.infNFe.ide;
    const issued = `NFC-e nº ${nNF.padStart(9, '0')} - série ${serie.padStart(3, '0')} emitida em: ${this.when(dhEmi, cUF)}`;
    const prot = context.prot;
    if (!prot) return [this.text(issued, 'center', 18, false)];
    const number = prot.infProt.nProt.replace(
      /([0-9]{3})([0-9]{10})(.*)/g,
      '$1 $2 $3',
    );
    const notice = prot.infProt.xMsg
      ? `$(${prot.infProt.cMsg}) ${prot.infProt.xMsg}`
      : '';
    return [
      this.text(issued, 'center', 18, false),
      ...(notice ? [this.text(notice, 'left', 16, false)] : []),
      this.text(
        `Protocolo de autorização: ${number}\nData de autorização: ${this.when(prot.infProt.dhRecbto, cUF)}`,
        'center',
        16,
        false,
      ),
    ];
  }
}
