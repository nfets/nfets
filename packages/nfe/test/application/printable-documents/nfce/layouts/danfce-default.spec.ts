import path from 'node:path';
import type { Writable } from 'node:stream';
import {
  createWriteStream,
  existsSync,
  readFileSync,
  statSync,
  unlinkSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { PDFParse } from 'pdf-parse';

import { DanfceDefaultPdfDocument } from '@nfets/nfe/application/printable-documents/nfce/layouts/danfce-default';
import { expectInOrder } from '@nfets/test/expects';

/**
 * @jest-environment node
 */
// Note: This test uses pdf-parse which depends on @napi-rs/canvas (a native module).
// Jest may report an open handle warning from the native module, but this is expected
// and doesn't prevent tests from completing (forceExit: true is set in jest.config).
describe('DanfceDefault', () => {
  let file: string;
  let stream: Writable;
  let danfce: DanfceDefaultPdfDocument;

  beforeEach(() => {
    const tmp = tmpdir();
    file = path.join(tmp, `${new Date().getTime()}.pdf`);
    stream = createWriteStream(file);
    danfce = new DanfceDefaultPdfDocument(stream);
  });

  afterEach(() => {
    if (existsSync(file)) unlinkSync(file);
  });

  afterAll(async () => {
    await new Promise((resolve) => setImmediate(resolve));
  });

  it('should build a default danfce layout with a complete xml production protocoled', async () => {
    await danfce.build(
      readFileSync(
        path.join(
          __dirname,
          '..',
          'mocks',
          'complete-xml-production-protocoled.xml',
        ),
      ).toString('utf-8'),
    );

    await new Promise<void>(
      (resolve) => (danfce.end(), stream.on('finish', () => resolve())),
    );

    expect(existsSync(file)).toBe(true);
    expect(statSync(file).size).toBeGreaterThan(0);

    const data = readFileSync(file);
    const parser = new PDFParse({ data });

    try {
      const { text } = await parser.getText();

      // Header section - company information in order
      expectInOrder(text)
        .toContain('CNPJ N4.BW1.CV0/0001-00')
        .toContain('IE: 261471520')
        .toContain('email@example.com')
        .toContain('Rua Silvino Ciarini, S/N')
        .toContain('Industriarios')
        .toContain('Concordia - SC')
        .toContain('Fone: (99) 99999-9999')

        // Document title and fiscal messages
        .toContain('Documento Auxiliar da Nota Fiscal de Consumidor')
        .toContain('Eletrônica')
        .toContain('Não permite aproveitamento de crédito de ICMS')

        // Items table headers
        .toContain('#')
        .toContain('cod.')
        .toContain('descrição')
        .toContain('qtde')
        .toContain('unit.')
        .toContain('total')

        // Sample items from XML
        .toContain('Coca cola Lata 350ml')
        .toContain('319238921')
        .toContain('319238921312312312312')
        .toContain('asdijas98djas98')
        .toContain(
          'cProd com 60 caracteres igual ao schema para testar o layout',
        )
        .toContain('xProd')
        .toContain('com 120 caracteres igual ao schema para testar o layout')
        .toContain('ver se o layout quebra a linha corretamente quando a des')

        // Item quantities and values
        .toContain('1,00 UN')
        .toContain('10,00')

        // Totals section
        .toContain('Qtde. Total de Itens')
        .toContain('21')
        .toContain('Valor Total dos Produtos')
        .toContain('Valor a Pagar')

        // Payments section
        .toContain('Forma de Pagamento')
        .toContain('Valor pago R$')
        .toContain('Dinheiro')
        .toContain('Cheque')
        .toContain('Cartão de Crédito')
        .toContain('Cartão de Débito')
        .toContain('Cartão da Loja/Outros Crediários')

        // Access key section
        .toContain('Consulte pela Chave de Acesso em')
        .toContain('https://hom.sat.sef.sc.gov.br/nfce/consulta')
        .toContain('4225 11N4 BW1C V000 0100 6506 7000 0011 3016 7240 6275')

        // Recipient/Consumer section
        .toContain('CONSUMIDOR - CNPJ: N4.BW1.CV0/0001-00')
        .toContain('TESTE saiudh uiashd uiahdhasu')
        .toContain(' - Rua Rua Silvino Ciarini, S/N')
        .toContain('Industriarios')
        .toContain('teste, Concordia - SC')

        // NFC-e metadata
        .toContain(
          'NFC-e nº 000001130 - série 067 emitida em: 21/11/2025 10:42:39',
        )

        // Protocol information
        .toContain('Protocolo de autorização: 342 2500006262 07')
        .toContain('Data de autorização: 21/11/2025 10:42:40')

        // Tax information
        .toContain('Tributos Totais Incidentes (Lei Federal 12.741/2012): R$')
        .toContain('1,49')
        .toContain('Trib aprox Fed: R$ 0,08')
        .toContain('Est: R$ 0,07')
        .toContain('Mun: R$ 0,00')
        .toContain(
          `Fonte:
IBPT/empresometro.com.br 0D61CD`,
        )

        // Footer
        .toContain('gerado por github.com/nfets/nfets')

        // assert always have 1 page with correct height
        .toContain('-- 1 of 1 --');
    } finally {
      await parser.destroy();
    }
  });

  it('should build a default danfce layout with a complete xml production', async () => {
    await danfce.build(
      readFileSync(
        path.join(
          __dirname,
          '..',
          'mocks',
          'complete-xml-production-not-protocoled.xml',
        ),
      ).toString('utf-8'),
    );

    await new Promise<void>(
      (resolve) => (danfce.end(), stream.on('finish', () => resolve())),
    );

    expect(existsSync(file)).toBe(true);
    expect(statSync(file).size).toBeGreaterThan(0);

    const data = readFileSync(file);
    const parser = new PDFParse({ data });

    try {
      const { text } = await parser.getText();

      // Header section - company information in order
      expectInOrder(text)
        .toContain('CNPJ N4.BW1.CV0/0001-00')
        .toContain('IE: 261471520')
        .toContain('email@example.com')
        .toContain('Rua Silvino Ciarini, S/N')
        .toContain('Industriarios')
        .toContain('Concordia - SC')
        .toContain('Fone: (99) 99999-9999')

        // Document title and fiscal messages
        .toContain('Documento Auxiliar da Nota Fiscal de Consumidor')
        .toContain('Eletrônica')
        .toContain('Não permite aproveitamento de crédito de ICMS')

        // Pending authorization message (first occurrence)
        .toContain('PENDENTE DE AUTORIZAÇÃO - SEM VALOR FISCAL')

        // Items table headers
        .toContain('#')
        .toContain('cod.')
        .toContain('descrição')
        .toContain('qtde')
        .toContain('unit.')
        .toContain('total')

        // first item
        .toContain('001')
        .toContain('3')
        .toContain('Coca cola Lata 350ml')
        .toContain('1,00 UN')
        .toContain('10,00')
        .toContain('10,00')

        // nItem 18
        .toContain(
          'cProd com 60 caracteres igual ao schema para testar o layout',
        )
        .toContain('xProd')
        .toContain('com 120 caracteres igual ao schema para testar o layout')
        .toContain('ver se o layout quebra a linha corretamente quando a des')
        .toContain('1,00 UN')
        .toContain('10,00')
        .toContain('10,00')

        // last item
        .toContain('021')
        .toContain('3')
        .toContain('Coca cola Lata 350ml')
        .toContain('1,00 UN')
        .toContain('10,00')
        .toContain('10,00')

        // Totals section
        .toContain('Qtde. Total de Itens')
        .toContain('21')
        .toContain('Valor Total dos Produtos')
        .toContain('Valor a Pagar')

        // Payments section
        .toContain('Forma de Pagamento')
        .toContain('Valor pago R$')
        .toContain('Dinheiro')
        .toContain('Cheque')
        .toContain('Cartão de Crédito')
        .toContain('Cartão de Débito')
        .toContain('Cartão da Loja/Outros Crediários')

        // Access key section
        .toContain('Consulte pela Chave de Acesso em')
        .toContain('https://hom.sat.sef.sc.gov.br/nfce/consulta')
        .toContain('4225 11N4 BW1C V000 0100 6506 7000 0011 3016 7240 6275')

        // Recipient/Consumer section
        .toContain('CONSUMIDOR - CNPJ: N4.BW1.CV0/0001-00')
        .toContain('TESTE saiudh uiashd uiahdhasu')
        .toContain(' - Rua Rua Silvino Ciarini, S/N')
        .toContain('Industriarios')
        .toContain('teste, Concordia - SC')

        // NFC-e metadata
        .toContain(
          'NFC-e nº 000001130 - série 067 emitida em: 21/11/2025 10:42:39',
        )

        // Pending authorization message (second occurrence - after metadata)
        .toContain('PENDENTE DE AUTORIZAÇÃO - SEM VALOR FISCAL')

        // Footer
        .toContain('gerado por github.com/nfets/nfets')

        // assert always have 1 page with correct height
        .toContain('-- 1 of 1 --');
    } finally {
      await parser.destroy();
    }
  });

  it('should build a default danfce layout with a complete xml homolog protocoled', async () => {
    await danfce.build(
      readFileSync(
        path.join(
          __dirname,
          '..',
          'mocks',
          'complete-xml-homolog-protocoled.xml',
        ),
      ).toString('utf-8'),
    );

    await new Promise<void>(
      (resolve) => (danfce.end(), stream.on('finish', () => resolve())),
    );

    expect(existsSync(file)).toBe(true);
    expect(statSync(file).size).toBeGreaterThan(0);

    const data = readFileSync(file);
    const parser = new PDFParse({ data });

    try {
      const { text } = await parser.getText();

      // Header section - company information in order
      expectInOrder(text)
        .toContain('CNPJ N4.BW1.CV0/0001-00')
        .toContain('IE: 261471520')
        .toContain('email@example.com')
        .toContain('Rua Silvino Ciarini, S/N')
        .toContain('Industriarios')
        .toContain('Concordia - SC')
        .toContain('Fone: (99) 99999-9999')

        // Document title and fiscal messages
        .toContain('Documento Auxiliar da Nota Fiscal de Consumidor')
        .toContain('Eletrônica')
        .toContain('Não permite aproveitamento de crédito de ICMS')

        // Homolog message
        .toContain(
          `EMITIDA EM AMBIENTE DE HOMOLOGAÇÃO – SEM
VALOR FISCAL`,
        )

        // Items table headers
        .toContain('#')
        .toContain('cod.')
        .toContain('descrição')
        .toContain('qtde')
        .toContain('unit.')
        .toContain('total')

        // Sample items from XML
        .toContain('Coca cola Lata 350ml')
        .toContain('319238921')
        .toContain('319238921312312312312')
        .toContain('asdijas98djas98')
        .toContain(
          'cProd com 60 caracteres igual ao schema para testar o layout',
        )
        .toContain('xProd')
        .toContain('com 120 caracteres igual ao schema para testar o layout')
        .toContain('ver se o layout quebra a linha corretamente quando a des')

        // Item quantities and values
        .toContain('1,00 UN')
        .toContain('10,00')

        // Totals section
        .toContain('Qtde. Total de Itens')
        .toContain('21')
        .toContain('Valor Total dos Produtos')
        .toContain('Valor a Pagar')

        // Payments section
        .toContain('Forma de Pagamento')
        .toContain('Valor pago R$')
        .toContain('Dinheiro')
        .toContain('Cheque')
        .toContain('Cartão de Crédito')
        .toContain('Cartão de Débito')
        .toContain('Cartão da Loja/Outros Crediários')

        // Access key section
        .toContain('Consulte pela Chave de Acesso em')
        .toContain('https://hom.sat.sef.sc.gov.br/nfce/consulta')
        .toContain('4225 11N4 BW1C V000 0100 6506 7000 0011 3016 7240 6275')

        // Recipient/Consumer section
        .toContain('CONSUMIDOR - CNPJ: N4.BW1.CV0/0001-00')
        .toContain('TESTE saiudh uiashd uiahdhasu')
        .toContain(' - Rua Rua Silvino Ciarini, S/N')
        .toContain('Industriarios')
        .toContain('teste, Concordia - SC')

        // NFC-e metadata
        .toContain(
          'NFC-e nº 000001130 - série 067 emitida em: 21/11/2025 10:42:39',
        )

        // Protocol information
        .toContain('Protocolo de autorização: 342 2500006262 07')
        .toContain('Data de autorização: 21/11/2025 10:42:40')

        // Footer
        .toContain('gerado por github.com/nfets/nfets')

        // assert always have 1 page with correct height
        .toContain('-- 1 of 1 --');
    } finally {
      await parser.destroy();
    }
  });

  it('should build a default danfce layout with a complete xml homolog contingency', async () => {
    await danfce.build(
      readFileSync(
        path.join(
          __dirname,
          '..',
          'mocks',
          'complete-xml-homolog-contingency.xml',
        ),
      ).toString('utf-8'),
    );

    await new Promise<void>(
      (resolve) => (danfce.end(), stream.on('finish', () => resolve())),
    );

    expect(existsSync(file)).toBe(true);
    expect(statSync(file).size).toBeGreaterThan(0);

    const data = readFileSync(file);
    const parser = new PDFParse({ data });

    try {
      const { text } = await parser.getText();

      // Header section - company information in order
      expectInOrder(text)
        .toContain('CNPJ N4.BW1.CV0/0001-00')
        .toContain('IE: 261471520')
        .toContain('email@example.com')
        .toContain('Rua Silvino Ciarini, S/N')
        .toContain('Industriarios')
        .toContain('Concordia - SC')
        .toContain('Fone: (99) 99999-9999')

        // Document title and fiscal messages
        .toContain('Documento Auxiliar da Nota Fiscal de Consumidor')
        .toContain('Eletrônica')
        .toContain('Não permite aproveitamento de crédito de ICMS')

        // Contingency message (first occurrence)
        .toContain(
          `EMITIDA EM CONTINGÊNCIA
Pendente de autorização`,
        )

        // Homolog message
        .toContain(
          `EMITIDA EM AMBIENTE DE HOMOLOGAÇÃO – SEM
VALOR FISCAL`,
        )

        // Items table headers
        .toContain('#')
        .toContain('cod.')
        .toContain('descrição')
        .toContain('qtde')
        .toContain('unit.')
        .toContain('total')

        // Sample items from XML
        .toContain('Coca cola Lata 350ml')
        .toContain('319238921')
        .toContain('319238921312312312312')
        .toContain('asdijas98djas98')
        .toContain(
          'cProd com 60 caracteres igual ao schema para testar o layout',
        )
        .toContain('xProd')
        .toContain('com 120 caracteres igual ao schema para testar o layout')
        .toContain('ver se o layout quebra a linha corretamente quando a des')

        // Item quantities and values
        .toContain('1,00 UN')
        .toContain('10,00')

        // Totals section
        .toContain('Qtde. Total de Itens')
        .toContain('21')
        .toContain('Valor Total dos Produtos')
        .toContain('Valor a Pagar')

        // Payments section
        .toContain('Forma de Pagamento')
        .toContain('Valor pago R$')
        .toContain('Dinheiro')
        .toContain('Cheque')
        .toContain('Cartão de Crédito')
        .toContain('Cartão de Débito')
        .toContain('Cartão da Loja/Outros Crediários')

        // Access key section
        .toContain('Consulte pela Chave de Acesso em')
        .toContain('https://hom.sat.sef.sc.gov.br/nfce/consulta')
        .toContain('4225 11N4 BW1C V000 0100 6506 7000 0011 3016 7240 6275')

        // Recipient/Consumer section
        .toContain('CONSUMIDOR - CNPJ: N4.BW1.CV0/0001-00')
        .toContain('TESTE saiudh uiashd uiahdhasu')
        .toContain(' - Rua Rua Silvino Ciarini, S/N')
        .toContain('Industriarios')
        .toContain('teste, Concordia - SC')

        // NFC-e metadata
        .toContain(
          'NFC-e nº 000001130 - série 067 emitida em: 21/11/2025 10:42:39',
        )

        // Contingency message (second occurrence - after metadata)
        .toContain(
          `EMITIDA EM CONTINGÊNCIA
Pendente de autorização`,
        )

        // Footer
        .toContain('gerado por github.com/nfets/nfets')

        // assert always have 1 page with correct height
        .toContain('-- 1 of 1 --');
    } finally {
      await parser.destroy();
    }
  });

  it('prints gross item totals with a discount line only under discounted items', async () => {
    await danfce.build(
      readFileSync(
        path.join(__dirname, '..', 'mocks', 'nfce-rtc-services.xml'),
      ).toString('utf-8'),
    );

    await new Promise<void>(
      (resolve) => (danfce.end(), stream.on('finish', () => resolve())),
    );

    const parser = new PDFParse({ data: readFileSync(file) });

    try {
      const { text } = await parser.getText();
      const items = text.slice(text.indexOf('P001'), text.indexOf('P002'));

      expect(text).not.toContain('desc.');
      expect(items.match(/Desconto/g)).toHaveLength(1);

      expectInOrder(text)
        .toContain('P001')
        .toContain('1.000,00')
        .toContain('S001')
        .toContain('300,00')
        .toContain('Desconto')
        .toContain('40,00')
        .toContain('P002')
        .toContain('Valor Total dos Produtos')
        .toContain('2.100,00')
        .toContain('Valor Total dos Descontos')
        .toContain('-40,00')
        .toContain('Valor a Pagar')
        .toContain('2.385,00');
    } finally {
      await parser.destroy();
    }
  });

  it('prints the emitter logo only when one is set', async () => {
    const xml = readFileSync(
      path.join(
        __dirname,
        '..',
        'mocks',
        'complete-xml-production-protocoled.xml',
      ),
    ).toString('utf-8');
    const logo =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

    await danfce.build(xml);
    await new Promise<void>(
      (resolve) => (danfce.end(), stream.on('finish', () => resolve())),
    );
    expect(readFileSync(file).toString('latin1')).not.toMatch(
      /\/Subtype\s*\/Image/,
    );

    const logoFile = path.join(tmpdir(), `danfce-logo-${Date.now()}.pdf`);
    const logoStream = createWriteStream(logoFile);
    const withLogo = new DanfceDefaultPdfDocument(logoStream);
    withLogo.setLogo(logo);
    try {
      await withLogo.build(xml);
      await new Promise<void>(
        (resolve) => (withLogo.end(), logoStream.on('finish', () => resolve())),
      );
      expect(readFileSync(logoFile).toString('latin1')).toMatch(
        /\/Subtype\s*\/Image/,
      );
    } finally {
      if (existsSync(logoFile)) unlinkSync(logoFile);
    }
  });
});
