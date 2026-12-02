import {
  Decimal,
  dateToolkit,
  timezones,
  type DecimalValue,
} from '@nfets/core';
import type { NFe } from '@nfets/nfe/domain';
import type { EnderDest } from '@nfets/nfe/domain/entities/nfe/inf-nfe/dest';

import type { ReceiptBlock, ReceiptColumns } from '../receipt';

export abstract class ReceiptMarkup {
  protected text(
    value: string,
    align: 'left' | 'center' | 'right',
    size: number,
    bold: boolean,
    href?: string,
  ): ReceiptBlock {
    return { kind: 'text', text: value, align, size, bold, href };
  }

  protected columns(
    cells: string[],
    aligns: ('left' | 'center' | 'right')[],
    widths: number[],
    size: number,
    bold: boolean,
  ): ReceiptColumns {
    return { kind: 'columns', cells, aligns, widths, size, bold };
  }

  protected pair(
    label: string,
    value: string,
    size: number,
    bold: boolean,
  ): ReceiptBlock {
    return { kind: 'pair', label, value, size, bold };
  }

  protected rule(): ReceiptBlock {
    return { kind: 'rule' };
  }

  protected gap(size: number): ReceiptBlock {
    return { kind: 'gap', size };
  }

  protected amount(
    label: string,
    value: DecimalValue | undefined,
    prefix = '',
  ): ReceiptBlock[] {
    if (!value || Number.parseFloat(value.toString()) <= 0) return [];
    return [this.pair(label, `${prefix}${this.money(value)}`, 18, false)];
  }

  protected visible(value: string): string {
    const source = value.trim();
    let result = '';
    for (let index = 0; index < source.length; index++) {
      const code = source.charCodeAt(index);
      if (code <= 0x08) continue;
      if (code >= 0x0b && code <= 0x0c) continue;
      if (code >= 0x0e && code <= 0x1f) continue;
      if (code >= 0x7f && code <= 0x9f) continue;
      result += source[index];
    }
    return result;
  }

  protected phone(value: string): string {
    return `Fone: ${value.replace(/(\d{2})(\d{4,5})(\d{4})/, '($1) $2-$3')}`;
  }

  protected consumerAddress(address?: EnderDest): string {
    if (!address?.xLgr || !address.CEP) return '';
    const complement = address.xCpl ? `, ${address.xCpl}` : '';
    return ` - Rua ${address.xLgr}, ${address.nro}, ${address.xBairro}${complement}, ${address.xMun} - ${address.UF}`;
  }

  protected document(cnpj?: string, cpf?: string): string {
    if (cnpj?.length === 14)
      return `CNPJ ${cnpj.replace(/([A-Z0-9]{2})([A-Z0-9]{3})([A-Z0-9]{3})([A-Z0-9]{4})([A-Z0-9]{2})/, '$1.$2.$3/$4-$5')}`;
    if (cpf?.length === 11)
      return `CPF ${cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')}`;
    return '';
  }

  protected money(
    value: DecimalValue | undefined,
    maximumFractionDigits = 2,
    minimumFractionDigits = 2,
  ): string {
    return new Decimal(value ?? 0).toNumber().toLocaleString('pt-BR', {
      minimumFractionDigits,
      maximumFractionDigits,
    });
  }

  protected when(value: string, cUF: NFe['infNFe']['ide']['cUF']): string {
    return dateToolkit(value).tz(timezones[cUF]).format('DD/MM/YYYY HH:mm:ss');
  }

  protected many<T>(value: T | T[] | undefined): T[] {
    if (value === undefined || value === null) return [];
    return Array.isArray(value) ? value : [value];
  }

  protected filled(value: DecimalValue | undefined): value is DecimalValue {
    return !!value && Number.parseFloat(value.toString()) > 0;
  }
}
