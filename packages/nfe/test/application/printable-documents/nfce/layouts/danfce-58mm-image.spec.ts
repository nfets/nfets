import { Writable } from 'node:stream';
import { readFileSync } from 'node:fs';
import path from 'node:path';

import { defaultCreditsText } from '@nfets/nfe/domain/entities/printable-documents/nfce';
import { SvgReceipt } from '@nfets/nfe/application/printable-documents/nfce/image/svg-receipt';
import {
  Danfce58mmImage,
  Danfce58mmReducedImage,
} from '@nfets/nfe/application/printable-documents/nfce/layouts/danfce-58mm';
import { DanfeSimplificado58mmImage } from '@nfets/nfe/application/printable-documents/nfe/layouts/danfe-simplificado-58mm';
import { DanfeSimplificadoTipo258mmImage } from '@nfets/nfe/application/printable-documents/nfe/layouts/danfe-simplificado-tipo2-58mm';
import type { DanfceImageDocument } from '@nfets/nfe/application/printable-documents/nfce/image/danfce-image-document';

describe('Danfce58mmImage', () => {
  const render = jest.spyOn(SvgReceipt.prototype, 'render');

  afterEach(() => render.mockClear());

  function printed() {
    return JSON.stringify(render.mock.calls.at(-1)?.[0]);
  }

  function svg() {
    return String(render.mock.results.at(-1)?.value);
  }

  function xml(name: string) {
    return readFileSync(path.join(__dirname, '..', 'mocks', name), 'utf-8');
  }

  async function draw(source: string, apply?: (doc: Danfce58mmImage) => void) {
    const stream = new Writable({
      write(_chunk, _encoding, callback) {
        callback();
      },
    });
    const doc = new Danfce58mmImage(stream);
    apply?.(doc);
    await doc.build(source);
    doc.end();
    return svg();
  }

  it('renders the danfce sections as svg, including contingency and homologation', async () => {
    const image = await draw(xml('complete-xml-homolog-contingency.xml'));

    expect(image.startsWith('<svg ')).toBe(true);
    expect(image).not.toContain('<text ');
    expect(image).toContain('width="384"');
    expect(printed()).toContain(
      'Documento Auxiliar da Nota Fiscal de Consumidor Eletrônica',
    );
    expect(printed()).toContain(
      'Não permite aproveitamento de crédito de ICMS',
    );
    expect(printed()).toContain('EMITIDA EM CONTINGÊNCIA');
    expect(printed()).toContain('Pendente de autorização');
    expect(printed()).toContain(
      'EMITIDA EM AMBIENTE DE HOMOLOGAÇÃO – SEM VALOR FISCAL',
    );
    expect(printed()).toContain('Fone:');
    expect(printed()).toContain('CONSUMIDOR -');
    expect(printed()).toContain('Trib aprox');
    expect(printed()).toContain('CÓDIGO');
    expect(printed()).toContain('DESCRIÇÃO');
    expect(printed()).toContain('QTD');
    expect(printed()).toContain('Valor a Pagar');
    expect(printed()).not.toContain('gerado por github.com/nfets/nfets');
    expect(image).toContain('<rect ');
  });

  it('omits the item lines on the reduced receipt', async () => {
    const stream = new Writable({
      write(_chunk, _encoding, callback) {
        callback();
      },
    });
    const doc = new Danfce58mmReducedImage(stream);
    await doc.build(xml('complete-xml-homolog-contingency.xml'));
    doc.end();

    expect(printed()).not.toContain('DESCRIÇÃO');
    expect(printed()).toContain('Valor a Pagar');
  });

  it('prints a discount line only under discounted items and the totals summary', async () => {
    await draw(xml('nfce-rtc-services.xml'));

    const blocks = render.mock.calls.at(-1)?.[0].blocks ?? [];
    const discounts = blocks.filter(
      (block) => block.kind === 'pair' && block.label === 'Desconto',
    );

    expect(discounts).toEqual([
      expect.objectContaining({ label: 'Desconto', value: '40,00' }),
    ]);
    expect(printed()).toContain('Valor Total dos Produtos');
    expect(printed()).toContain('Valor Total dos Descontos');
    expect(printed()).toContain('-40,00');
    expect(printed()).not.toContain('Valor Total R$');
    expect(printed()).not.toContain('Desconto total R$');
  });

  it('marks a normal emission that is still without protocol', async () => {
    await draw(xml('complete-xml-production-not-protocoled.xml'));

    expect(printed()).toContain('PENDENTE DE AUTORIZAÇÃO - SEM VALOR FISCAL');
    expect(printed()).not.toContain('EMITIDA EM CONTINGÊNCIA');
  });

  it('stamps a cancelled nfce over the receipt', async () => {
    const image = await draw(xml('homolog-cancelled.xml'));

    expect(printed()).toContain('CANCELADA');
    expect(image).toContain('fill-opacity="0.6"');
    expect(printed()).toContain('342260000000099');
  });

  it('draws the logo when options.logo is set', async () => {
    const logo =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
    const image = await draw(
      xml('complete-xml-production-not-protocoled.xml'),
      (doc) => {
        doc.options.logo = logo;
      },
    );

    expect(image).toContain('<image ');
    expect(image).toContain(logo);
  });

  function nfeXml(name: string) {
    return readFileSync(
      path.join(__dirname, '..', '..', 'nfe', 'mocks', name),
      'utf-8',
    );
  }

  async function drawNfe(
    source: string,
    Layout: new (stream: Writable) => DanfceImageDocument,
  ) {
    const stream = new Writable({
      write(_chunk, _encoding, callback) {
        callback();
      },
    });
    const doc = new Layout(stream);
    await doc.build(source);
    doc.end();
  }

  it('prints DANFE simplificado for an nfe that is not tipo 2', async () => {
    await drawNfe(nfeXml('homolog-protocoled.xml'), DanfeSimplificado58mmImage);

    expect(printed()).toContain('DANFE Simplificado');
    expect(printed()).toContain('DESTINATÁRIO');
    expect(printed()).not.toContain('DANFE Simplificado - Tipo 2');
    expect(printed()).not.toContain(
      'Documento Auxiliar da Nota Fiscal de Consumidor Eletrônica',
    );
  });

  it('prints DANFE simplificado tipo 2 only when tpImp is 6', async () => {
    await drawNfe(
      nfeXml('simplificado-tipo2.xml'),
      DanfeSimplificadoTipo258mmImage,
    );

    expect(printed()).toContain('DANFE Simplificado - Tipo 2');
    expect(printed()).toContain('CONSUMIDOR');
  });

  it('prints the credits line only when options.credits is set', async () => {
    const image = await draw(
      xml('complete-xml-production-not-protocoled.xml'),
      (doc) => {
        doc.options.credits = defaultCreditsText;
      },
    );

    expect(printed()).toContain('gerado por github.com/nfets/nfets');
    expect(image).toContain('https://github.com/nfets/nfets');
  });
});
