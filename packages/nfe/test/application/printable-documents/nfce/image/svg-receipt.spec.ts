import { SvgReceipt } from '@nfets/nfe/application/printable-documents/nfce/image/svg-receipt';

describe('SvgReceipt', () => {
  const receipt = new SvgReceipt();

  it('draws the emitter logo on the left of the header lines', () => {
    const svg = receipt.render({
      width: 384,
      blocks: [
        {
          kind: 'logo',
          href: 'data:image/png;base64,aaaa',
          lines: [{ text: 'CNPJ 00.000.000/0001-00', size: 18, bold: false }],
        },
      ],
    });

    expect(svg).toContain('<image ');
    expect(svg).toContain('<path ');
    expect(svg).not.toContain('<text ');
  });

  it('stamps cancelled text over the receipt', () => {
    const svg = receipt.render({
      width: 384,
      blocks: [],
      stamp: ['CANCELADA', '05/11/2026 15:10:00 - 342260000000099'],
    });

    expect(svg).toContain('<path ');
    expect(svg).toContain('fill-opacity="0.6"');
  });

  it('keeps the section gap without a divider line', () => {
    const svg = receipt.render({ width: 384, blocks: [{ kind: 'rule' }] });

    expect(svg).not.toContain('<line ');
  });

  it('wraps a long label and a word wider than the line', () => {
    const svg = receipt.render({
      width: 120,
      blocks: [
        {
          kind: 'pair',
          label: 'Forma de pagamento comprida',
          value: '1.234,56',
          size: 18,
          bold: false,
        },
        {
          kind: 'text',
          text: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
          align: 'left',
          size: 18,
          bold: false,
        },
        {
          kind: 'columns',
          cells: ['UNIDADECOMPRIDA', '1'],
          aligns: ['left', 'right'],
          widths: [0.7, 0.3],
          size: 18,
          bold: false,
        },
      ],
    });
    const texts = svg.match(/<path /g) ?? [];

    expect(texts.length).toBeGreaterThan(4);
  });
});
