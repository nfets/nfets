import type { NFe } from '@nfets/nfe/domain';

import type { ReceiptBlock, ReceiptLogo } from '../receipt';
import type { DanfceImageBlock, DanfceImageBlockContext } from './block';
import { ReceiptMarkup } from './markup';

export class HeaderBlock extends ReceiptMarkup implements DanfceImageBlock {
  public build(context: DanfceImageBlockContext): ReceiptBlock[] {
    const lines = this.emitter(context.data);
    const logo = context.logo;
    return [
      ...(logo
        ? [{ kind: 'logo' as const, href: logo, lines }]
        : lines.map((line) =>
            this.text(line.text, 'center', line.size, line.bold),
          )),
      this.rule(),
      this.text(
        'Documento Auxiliar da Nota Fiscal de Consumidor Eletrônica',
        'center',
        16,
        false,
      ),
      this.text(
        'Não permite aproveitamento de crédito de ICMS',
        'center',
        16,
        false,
      ),
    ];
  }

  private emitter(data: NFe): ReceiptLogo['lines'] {
    const { emit } = data.infNFe;
    const address = emit.enderEmit;
    return [
      {
        text: `${this.document(emit.CNPJ, emit.CPF)}${emit.IE ? ` IE: ${emit.IE}` : ''}`,
        size: 18,
        bold: false,
      },
      { text: emit.xNome, size: 24, bold: true },
      {
        text: `${address.xLgr}, ${address.nro}, ${address.xBairro}, ${address.xMun} - ${address.UF}`,
        size: 18,
        bold: false,
      },
      ...(address.fone
        ? [{ text: this.phone(address.fone), size: 18, bold: false }]
        : []),
    ];
  }
}
