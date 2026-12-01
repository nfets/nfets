import {
  Decimal,
  Environment,
  Xml2JsToolkit,
  dateToolkit,
  timezones,
  type DecimalValue,
} from '@nfets/core';
import { TpEmis, type NFe } from '@nfets/nfe/domain';
import { TpEvent } from '@nfets/nfe/domain/entities/constants/tp-event';
import { TPagLabels } from '@nfets/nfe/domain/entities/constants/tpag';
import type { EnderDest } from '@nfets/nfe/domain/entities/nfe/inf-nfe/dest';
import type { ProtNFe } from '@nfets/nfe/domain/entities/nfe/prot-nfe';
import type { RetEvento } from '@nfets/nfe/domain/entities/services/evento';

import { defaultCreditsText } from '@nfets/nfe/domain/entities/printable-documents/nfce';

import type { DanfceNFeProc } from '../danfce';
import type {
  Receipt,
  ReceiptBlock,
  ReceiptColumns,
  ReceiptLogo,
} from '../image/receipt';
import { SvgReceipt } from '../image/svg-receipt';

const WIDTH = 384;

export class Danfce58mmImage {
  private readonly svgReceipt = new SvgReceipt();
  private logo?: string;
  private creditsText: string | undefined;

  public setLogo(logo?: string): this {
    this.logo = logo;
    return this;
  }

  public setCredits(credits: string | false = defaultCreditsText): this {
    this.creditsText = credits === false ? undefined : credits;
    return this;
  }

  public static async svg(xml: string): Promise<string> {
    return new Danfce58mmImage().render(xml);
  }

  public static async png(xml: string): Promise<Buffer> {
    return new Danfce58mmImage().png(xml);
  }

  public async png(xml: string): Promise<Buffer> {
    const svg = await this.render(xml);
    const { default: sharp } = await import('sharp');
    return sharp(Buffer.from(svg))
      .grayscale()
      .threshold(200)
      .png({ compressionLevel: 9 })
      .toBuffer();
  }

  public async render(xml: string): Promise<string> {
    const parsed = await new Xml2JsToolkit().parse<DanfceNFeProc | NFe>(xml);
    const data = 'NFe' in parsed ? parsed.NFe : parsed;
    const prot = 'protNFe' in parsed ? parsed.protNFe : undefined;
    const events = 'retEvento' in parsed ? many(parsed.retEvento) : [];
    const receipt: Receipt = {
      width: WIDTH,
      blocks: this.blocks(data, prot),
      stamp: this.cancel(data, events),
    };
    return this.svgReceipt.render(receipt);
  }

  private blocks(data: NFe, prot: ProtNFe | undefined): ReceiptBlock[] {
    return [
      ...this.header(data),
      ...this.fiscal(data, prot),
      ...this.homolog(data),
      rule(),
      ...this.items(data),
      rule(),
      ...this.totals(data),
      rule(),
      ...this.payments(data),
      rule(),
      ...this.accessKey(data),
      rule(),
      ...this.recipient(data),
      ...this.protocol(data, prot),
      ...this.qr(data),
      ...this.tributes(data),
      ...this.additional(data),
      ...this.credits(),
    ];
  }

  private header(data: NFe): ReceiptBlock[] {
    const lines = this.emitter(data);
    const logo = this.logo;
    return [
      ...(logo
        ? [{ kind: 'logo' as const, href: logo, lines }]
        : lines.map((line) => text(line.text, 'center', line.size, line.bold))),
      rule(),
      text(
        'Documento Auxiliar da Nota Fiscal de Consumidor Eletrônica',
        'center',
        16,
        false,
      ),
      text(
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
        text: `${document(emit.CNPJ, emit.CPF)}${emit.IE ? ` IE: ${emit.IE}` : ''}`,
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
        ? [{ text: phone(address.fone), size: 18, bold: false }]
        : []),
    ];
  }

  private fiscal(data: NFe, prot: ProtNFe | undefined): ReceiptBlock[] {
    if (data.infNFe.ide.tpEmis !== TpEmis.Normal) {
      return [
        text(
          prot
            ? 'EMITIDA EM CONTINGÊNCIA'
            : 'EMITIDA EM CONTINGÊNCIA\nPendente de autorização',
          'center',
          16,
          true,
        ),
      ];
    }
    if (!prot)
      return [
        text('PENDENTE DE AUTORIZAÇÃO - SEM VALOR FISCAL', 'center', 16, true),
      ];
    return [];
  }

  private homolog(data: NFe): ReceiptBlock[] {
    if (data.infNFe.ide.tpAmb === Environment.Production) return [];
    return [
      text(
        'EMITIDA EM AMBIENTE DE HOMOLOGAÇÃO – SEM VALOR FISCAL',
        'center',
        16,
        true,
      ),
    ];
  }

  private items(data: NFe): ReceiptBlock[] {
    const widths = [0.2, 0.12, 0.33, 0.35];
    const aligns: ('left' | 'center' | 'right')[] = [
      'left',
      'center',
      'center',
      'right',
    ];
    const detailWidths = [0.3, 0.7];
    const detailAligns: ('left' | 'center' | 'right')[] = ['left', 'left'];
    return [
      columns(['CÓDIGO', 'DESCRIÇÃO'], detailAligns, detailWidths, 18, true),
      columns(['QTD', 'UN', 'VL UNIT', 'TOTAL'], aligns, widths, 18, true),
      ...many(data.infNFe.det).flatMap((item) => [
        columns(
          [item.prod.cProd, item.prod.xProd],
          detailAligns,
          detailWidths,
          18,
          false,
        ),
        columns(
          [
            money(item.prod.qCom, 4),
            item.prod.uCom,
            money(item.prod.vUnCom, 4, 4),
            money(item.prod.vProd),
          ],
          aligns,
          widths,
          18,
          false,
        ),
        gap(6),
      ]),
    ];
  }

  private totals(data: NFe): ReceiptBlock[] {
    const { ICMSTot, ISSQNtot, IBSCBSTot, ISTot } = data.infNFe.total;
    return [
      pair(
        'Qtde. Total de Itens',
        String(many(data.infNFe.det).length),
        18,
        false,
      ),
      ...amount('Valor Total R$', ICMSTot.vProd),
      ...amount('Valor dos Serviços R$', ISSQNtot?.vServ),
      ...amount('Desconto total R$', ICMSTot.vDesc, '-'),
      ...amount('Frete total R$', ICMSTot.vFrete),
      ...amount('Seguro total R$', ICMSTot.vSeg),
      ...amount('Outras despesas total R$', ICMSTot.vOutro),
      ...amount('(+) CBS R$', IBSCBSTot?.gCBS?.vCBS),
      ...amount('(+) IBS R$', IBSCBSTot?.gIBS?.vIBS),
      ...amount('(+) IS R$', ISTot?.vIS),
      pair('Valor a Pagar R$', money(ICMSTot.vNF), 18, true),
    ];
  }

  private payments(data: NFe): ReceiptBlock[] {
    const payments = many(data.infNFe.pag.detPag);
    return [
      ...(payments.length > 0
        ? [
            pair('Forma de Pagamento', 'Valor pago R$', 18, true),
            ...payments.map((payment) =>
              pair(TPagLabels[payment.tPag], money(payment.vPag), 18, false),
            ),
          ]
        : []),
      ...(filled(data.infNFe.pag.vTroco)
        ? [pair('Troco R$', money(data.infNFe.pag.vTroco), 18, false)]
        : []),
    ];
  }

  private accessKey(data: NFe): ReceiptBlock[] {
    const id = data.infNFe.$.Id;
    const url = data.infNFeSupl?.urlChave ?? '';
    return [
      text('Consulte pela Chave de Acesso em', 'center', 16, false),
      ...(url ? [text(url, 'center', 16, false)] : []),
      ...(id
        ? [
            text(
              id
                .substring(3)
                .replace(/(.{4})/g, '$1 ')
                .trim(),
              'center',
              16,
              false,
            ),
          ]
        : []),
    ];
  }

  private recipient(data: NFe): ReceiptBlock[] {
    const dest = data.infNFe.dest;
    if (!dest)
      return [text('CONSUMIDOR NÃO IDENTIFICADO', 'center', 18, false)];
    const doc =
      document(dest.CNPJ, dest.CPF) ||
      (dest.idEstrangeiro ? `Id. Estrangeiro: ${dest.idEstrangeiro}` : '');
    const name = `${dest.xNome ?? ''}${consumerAddress(dest.enderDest)}`;
    return [
      text(`CONSUMIDOR - ${doc}`, 'center', 18, false),
      ...(name ? [text(name, 'center', 18, false)] : []),
    ];
  }

  private protocol(data: NFe, prot: ProtNFe | undefined): ReceiptBlock[] {
    const { nNF, serie, dhEmi, cUF } = data.infNFe.ide;
    const issued = `NFC-e nº ${nNF.padStart(9, '0')} - série ${serie.padStart(3, '0')} emitida em: ${when(dhEmi, cUF)}`;
    if (!prot) return [text(issued, 'center', 18, false)];
    const number = prot.infProt.nProt.replace(
      /([0-9]{3})([0-9]{10})(.*)/g,
      '$1 $2 $3',
    );
    const notice = prot.infProt.xMsg
      ? `$(${prot.infProt.cMsg}) ${prot.infProt.xMsg}`
      : '';
    return [
      text(issued, 'center', 18, false),
      ...(notice ? [text(notice, 'left', 16, false)] : []),
      text(
        `Protocolo de autorização: ${number}\nData de autorização: ${when(prot.infProt.dhRecbto, cUF)}`,
        'center',
        16,
        false,
      ),
    ];
  }

  private qr(data: NFe): ReceiptBlock[] {
    const value = data.infNFeSupl?.qrCode;
    if (!value) return [];
    return [{ kind: 'qr', value, size: Math.round(WIDTH * 0.7) }];
  }

  private tributes(data: NFe): ReceiptBlock[] {
    const value = filled(data.infNFe.total.ICMSTot.vTotTrib)
      ? money(data.infNFe.total.ICMSTot.vTotTrib)
      : '-----';
    return [
      text(
        `Tributos Totais Incidentes (Lei Federal 12.741/2012): R$ ${value}`,
        'center',
        16,
        false,
      ),
    ];
  }

  private additional(data: NFe): ReceiptBlock[] {
    const textValue = (data.infNFe.infAdic?.infCpl ?? '')
      .replaceAll(';', '\n')
      .split('\n')
      .map((line) => visible(line))
      .filter((line) => line.length > 0)
      .join('\n');
    if (textValue === '') return [];
    return [text(textValue, 'center', 16, false)];
  }

  private credits(): ReceiptBlock[] {
    const credits = this.creditsText;
    if (!credits) return [];
    const href =
      credits === defaultCreditsText
        ? 'https://github.com/nfets/nfets'
        : undefined;
    return [gap(8), text(credits, 'center', 16, false, href)];
  }

  private cancel(data: NFe, events: RetEvento[]): string[] | undefined {
    const found = events
      .map((event) => event.infEvento)
      .find(
        (event) =>
          event.tpEvento === TpEvent.Cancelamento &&
          ['101', '135', '151', '155'].includes(event.cStat),
      );
    if (!found) return undefined;
    const detail = [when(found.dhRegEvento, data.infNFe.ide.cUF), found.nProt]
      .filter(Boolean)
      .join(' - ');
    return detail ? ['CANCELADA', detail] : ['CANCELADA'];
  }
}

function text(
  value: string,
  align: 'left' | 'center' | 'right',
  size: number,
  bold: boolean,
  href?: string,
): ReceiptBlock {
  return { kind: 'text', text: value, align, size, bold, href };
}

function columns(
  cells: string[],
  aligns: ('left' | 'center' | 'right')[],
  widths: number[],
  size: number,
  bold: boolean,
): ReceiptColumns {
  return { kind: 'columns', cells, aligns, widths, size, bold };
}

function pair(
  label: string,
  value: string,
  size: number,
  bold: boolean,
): ReceiptBlock {
  return { kind: 'pair', label, value, size, bold };
}

function rule(): ReceiptBlock {
  return { kind: 'rule' };
}

function gap(size: number): ReceiptBlock {
  return { kind: 'gap', size };
}

function amount(
  label: string,
  value: DecimalValue | undefined,
  prefix = '',
): ReceiptBlock[] {
  if (!filled(value)) return [];
  return [pair(label, `${prefix}${money(value)}`, 18, false)];
}

function visible(value: string): string {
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

function phone(value: string): string {
  return `Fone: ${value.replace(/(\d{2})(\d{4,5})(\d{4})/, '($1) $2-$3')}`;
}

function consumerAddress(address?: EnderDest): string {
  if (!address?.xLgr || !address.CEP) return '';
  const complement = address.xCpl ? `, ${address.xCpl}` : '';
  return ` - Rua ${address.xLgr}, ${address.nro}, ${address.xBairro}${complement}, ${address.xMun} - ${address.UF}`;
}

function document(cnpj?: string, cpf?: string): string {
  if (cnpj?.length === 14)
    return `CNPJ ${cnpj.replace(/([A-Z0-9]{2})([A-Z0-9]{3})([A-Z0-9]{3})([A-Z0-9]{4})([A-Z0-9]{2})/, '$1.$2.$3/$4-$5')}`;
  if (cpf?.length === 11)
    return `CPF ${cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')}`;
  return '';
}

function money(
  value: DecimalValue | undefined,
  maximumFractionDigits = 2,
  minimumFractionDigits = 2,
): string {
  return new Decimal(value ?? 0).toNumber().toLocaleString('pt-BR', {
    minimumFractionDigits,
    maximumFractionDigits,
  });
}

function filled(value: DecimalValue | undefined): value is DecimalValue {
  return !!value && Number.parseFloat(value.toString()) > 0;
}

function when(value: string, cUF: NFe['infNFe']['ide']['cUF']): string {
  return dateToolkit(value).tz(timezones[cUF]).format('DD/MM/YYYY HH:mm:ss');
}

function many<T>(value: T | T[] | undefined): T[] {
  if (value === undefined || value === null) return [];
  return Array.isArray(value) ? value : [value];
}
