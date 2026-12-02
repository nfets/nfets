import type { Writable } from 'node:stream';

import { Xml2JsToolkit } from '@nfets/core';
import { TpEvent, type NFe } from '@nfets/nfe/domain';
import type { DanfeOptions } from '@nfets/nfe/domain/entities/printable-documents/nfe';
import type { PrintableDocument } from '@nfets/nfe/domain/entities/printable-documents/printable-document';
import type { RetEvento } from '@nfets/nfe/domain/entities/services/evento';

import type { DanfceNFeProc } from '../danfce';
import type { Receipt } from './receipt';
import { SvgReceipt } from './svg-receipt';
import type { DanfceImageBlock } from './blocks/block';
import { ReceiptMarkup } from './blocks/markup';

export abstract class DanfceImageDocument
  extends ReceiptMarkup
  implements PrintableDocument
{
  public options: Partial<DanfeOptions> = {};

  private readonly svgReceipt = new SvgReceipt();

  public constructor(protected readonly stream: Writable) {
    super();
  }

  protected abstract readonly width: number;
  protected abstract get blocks(): DanfceImageBlock[];

  public async build(xml: string): Promise<this> {
    const parsed = await new Xml2JsToolkit().parse<DanfceNFeProc | NFe>(xml);
    const data = 'NFe' in parsed ? parsed.NFe : parsed;
    const prot = 'protNFe' in parsed ? parsed.protNFe : undefined;
    const events = 'retEvento' in parsed ? this.many(parsed.retEvento) : [];
    const receipt: Receipt = {
      width: this.width,
      blocks: this.blocks.flatMap((block) =>
        block.build({
          data,
          prot,
          events,
          logo: this.options.logo,
          credits: this.options.credits,
          width: this.width,
        }),
      ),
      stamp: this.cancel(data, events),
    };
    const svg = this.svgReceipt.render(receipt);
    const png = await this.png(svg);
    this.stream.write(png);
    return this;
  }

  private async png(svg: string): Promise<Buffer> {
    const { default: sharp } = await import('sharp');
    return sharp(Buffer.from(svg))
      .grayscale()
      .threshold(200)
      .png({ compressionLevel: 9 })
      .toBuffer();
  }

  public end(): void {
    this.stream.end();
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
    const detail = [
      this.when(found.dhRegEvento, data.infNFe.ide.cUF),
      found.nProt,
    ]
      .filter(Boolean)
      .join(' - ');
    return detail ? ['CANCELADA', detail] : ['CANCELADA'];
  }
}
