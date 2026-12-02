import type { EnderEmit } from '@nfets/nfe/domain/entities/nfe/inf-nfe/emit';

import { ReceiptMarkup } from '../markup';

export abstract class SimplificadoMarkup extends ReceiptMarkup {
  protected identification(cnpj?: string, cpf?: string): string {
    return this.document(cnpj, cpf).replace(/^(CNPJ|CPF) /, '$1: ');
  }

  protected paragraphs(value?: string): string {
    return (value ?? '')
      .replaceAll(';', '\n')
      .split('\n')
      .map((line) => this.visible(line))
      .filter((line) => line.length > 0)
      .join('\n');
  }

  protected address(address?: Partial<EnderEmit>): string {
    if (!address?.xLgr) return '';
    const street = [address.xLgr, address.nro].filter(Boolean).join(', ');
    return [street, address.xBairro, address.xMun, address.UF]
      .filter(Boolean)
      .join(' - ');
  }
}
