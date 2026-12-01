import { readFileSync } from 'node:fs';
import path from 'node:path';

import { SvgReceipt } from '@nfets/nfe/application/printable-documents/nfce/image/svg-receipt';
import { Danfce58mmImage } from '@nfets/nfe/application/printable-documents/nfce/layouts/danfce-58mm';

describe('Danfce58mmImage', () => {
  const render = jest.spyOn(SvgReceipt.prototype, 'render');

  afterEach(() => render.mockClear());

  // Text is outlined into <path>s, so the printed lines are asserted on the receipt model.
  function printed() {
    return JSON.stringify(render.mock.calls.at(-1)?.[0]);
  }

  function xml(name: string) {
    return readFileSync(path.join(__dirname, '..', 'mocks', name), 'utf-8');
  }

  it('renders the danfce sections as svg, including contingency and homologation', async () => {
    const svg = await Danfce58mmImage.svg(
      xml('complete-xml-homolog-contingency.xml'),
    );

    expect(svg.startsWith('<svg ')).toBe(true);
    expect(svg).not.toContain('<text ');
    expect(svg).toContain('width="384"');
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
    expect(printed()).toContain('Valor a Pagar R$');
    expect(printed()).not.toContain('gerado por github.com/nfets/nfets');
    expect(svg).toContain('<rect ');
  });

  it('marks a normal emission that is still without protocol', async () => {
    await Danfce58mmImage.svg(
      xml('complete-xml-production-not-protocoled.xml'),
    );

    expect(printed()).toContain('PENDENTE DE AUTORIZAÇÃO - SEM VALOR FISCAL');
    expect(printed()).not.toContain('EMITIDA EM CONTINGÊNCIA');
  });

  it('stamps a cancelled nfce over the receipt', async () => {
    const svg = await Danfce58mmImage.svg(xml('homolog-cancelled.xml'));

    expect(printed()).toContain('CANCELADA');
    expect(svg).toContain('fill-opacity="0.6"');
    expect(printed()).toContain('342260000000099');
  });

  it('draws the logo when setLogo is called on the instance', async () => {
    const logo =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
    const svg = await new Danfce58mmImage()
      .setLogo(logo)
      .render(xml('complete-xml-production-not-protocoled.xml'));

    expect(svg).toContain('<image ');
    expect(svg).toContain(logo);
  });

  it('prints the credits line only when setCredits is called', async () => {
    const svg = await new Danfce58mmImage()
      .setCredits()
      .render(xml('complete-xml-production-not-protocoled.xml'));

    expect(printed()).toContain('gerado por github.com/nfets/nfets');
    expect(svg).toContain('https://github.com/nfets/nfets');
  });
});
