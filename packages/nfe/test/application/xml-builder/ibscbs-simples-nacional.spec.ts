import { Xml2JsToolkit } from '@nfets/core/infrastructure';
import { Decimal } from '@nfets/core/infrastructure';
import { NfeXmlBuilder } from '@nfets/nfe/application/xml-builder/nfe-xml-builder';
import type { IBSCBS } from '@nfets/nfe/domain/entities/nfe/inf-nfe/det/imposto/ibscbs';
import type { GIBSCBS } from '@nfets/nfe/domain/entities/nfe/inf-nfe/det/imposto/ibscbs/gibscbs';
import type { GTribSN as IGTribSN } from '@nfets/nfe/domain/entities/nfe/inf-nfe/det/imposto/ibscbs/g-trib-sn';
import type { IBSCBSTot } from '@nfets/nfe/domain/entities/nfe/inf-nfe/total';
import Schemas from '@nfets/nfe/domain/entities/transmission/schemas';
import { expectIsRight } from '@nfets/test/expects';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { GTribSN } from '@nfets/nfe/infrastructure/dto/nfe/inf-nfe/det/imposto/ibscbs/g-trib-sn';
import {
  createValidEmit,
  createValidIde,
  createValidItems,
  createValidPag,
  createValidTransp,
} from '../../fixtures/data';

const toolkit = new Xml2JsToolkit();

const gIBSCBSComplete = (): GIBSCBS => ({
  vBC: '100.00',
  vIBS: '1.00',
  gIBSUF: { pIBSUF: '0.1000', vIBSUF: '0.10' },
  gIBSMun: { pIBSMun: '0.9000', vIBSMun: '0.90' },
  gCBS: { pCBS: '0.9000', vCBS: '0.90' },
});

const gIBSCBSZeroAliquot = (): GIBSCBS => ({
  vBC: '100.00',
  vIBS: '0.00',
  gIBSUF: { pIBSUF: '0.1000', vIBSUF: '0.10' },
  gIBSMun: { pIBSMun: '0.9000', vIBSMun: '0.90' },
  gCBS: { pCBS: '0.0000', vCBS: '0.00' },
});

const gTribSNComplete = (): IGTribSN => ({
  gIBSSN: { pIBSSN: '0.1000', vIBSSN: '0.10' },
  gCBSSN: { pCBSSN: '0.9000', vCBSSN: '0.90' },
});

const gTribSNCbsOnly = (): IGTribSN => ({
  gCBSSN: { pCBSSN: '0.9000', vCBSSN: '0.90' },
});

type AssembleOptions = {
  ibscbs?: IBSCBS;
  ibscbsTot?: IBSCBSTot;
  cAtivSN?: string;
  tpRegimeIBSCBS?: string;
  crt?: string;
};

async function assembleXml(options: AssembleOptions = {}): Promise<string> {
  const afterDet = NfeXmlBuilder.create(toolkit, undefined, Schemas.PL_010h)
    .infNFe({ versao: '4.00' })
    .ide(createValidIde())
    .emit({
      ...createValidEmit(),
      CRT: options.crt ?? createValidEmit().CRT,
      tpRegimeIBSCBS: options.tpRegimeIBSCBS,
    })
    .det(createValidItems(), (ctx, item) =>
      ctx
        .prod({
          cProd: item.code,
          cEAN: 'SEM GTIN',
          xProd: item.description,
          NCM: '00',
          CFOP: '5102',
          uCom: item.unit,
          qCom: item.quantity,
          vUnCom: item.price,
          vProd: item.total,
          cEANTrib: 'SEM GTIN',
          uTrib: item.unit,
          qTrib: item.quantity,
          vUnTrib: item.price,
          indTot: '1',
          cAtivSN: options.cAtivSN,
        })
        .icms({
          ICMS00: {
            orig: '1',
            CST: '00',
            modBC: '0',
            vBC: '100',
            pICMS: 18.0,
            vICMS: Decimal.from('18').toString(),
          },
        })
        .pis({ PISNT: { CST: '08' } })
        .cofins({ COFINSNT: { CST: '08' } })
        .ibscbs(
          options.ibscbs ?? {
            CST: '000',
            cClassTrib: '000001',
          },
        )
        .vItem({ vItem: '100.00' }),
    );

  const withTotal = options.ibscbsTot
    ? afterDet.IBSCBSTot(options.ibscbsTot)
    : afterDet;

  const xml = await withTotal
    .transp(createValidTransp())
    .pag(createValidPag())
    .assemble();

  expectIsRight(xml);
  return xml.value;
}

function expectGIBSCBSGroups(xml: string, present: boolean) {
  if (present) {
    expect(xml).toContain('<gIBSCBS>');
    expect(xml).toContain('<gIBSUF>');
    expect(xml).toContain('<gIBSMun>');
    expect(xml).toContain('<gCBS>');
  } else {
    expect(xml).not.toContain('<gIBSCBS>');
  }
}

describe('IBSCBS × gTribSN combinations (NT 2026.005 / PL_010h)', () => {
  it('1) gIBSCBS (gIBSUF, gIBSMun, gCBS) without gTribSN', async () => {
    const xml = await assembleXml({
      ibscbs: {
        CST: '000',
        cClassTrib: '000001',
        gIBSCBS: gIBSCBSComplete(),
      },
    });

    expectGIBSCBSGroups(xml, true);
    expect(xml).toContain('<pIBSUF>0.1000</pIBSUF>');
    expect(xml).toContain('<pIBSMun>0.9000</pIBSMun>');
    expect(xml).toContain('<pCBS>0.9000</pCBS>');
    expect(xml).not.toContain('<gTribSN>');
    expect(xml).not.toContain('<gIBSSN>');
    expect(xml).not.toContain('<gCBSSN>');
  });

  it('2) gTribSN (gIBSSN, gCBSSN) without gIBSCBS', async () => {
    const xml = await assembleXml({
      crt: '1',
      cAtivSN: '01',
      ibscbs: {
        CST: '000',
        cClassTrib: '000001',
        gTribSN: gTribSNComplete(),
      },
    });

    expectGIBSCBSGroups(xml, false);
    expect(xml).toContain('<gTribSN>');
    expect(xml).toContain('<gIBSSN>');
    expect(xml).toContain('<pIBSSN>0.1000</pIBSSN>');
    expect(xml).toContain('<vIBSSN>0.10</vIBSSN>');
    expect(xml).toContain('<gCBSSN>');
    expect(xml).toContain('<pCBSSN>0.9000</pCBSSN>');
    expect(xml).toContain('<vCBSSN>0.90</vCBSSN>');
  });

  it('3) gIBSCBS with zero aliquots + gTribSN only gCBSSN', async () => {
    const xml = await assembleXml({
      crt: '2',
      cAtivSN: '01',
      ibscbs: {
        CST: '000',
        cClassTrib: '000001',
        gIBSCBS: gIBSCBSZeroAliquot(),
        gTribSN: gTribSNCbsOnly(),
      },
    });

    expectGIBSCBSGroups(xml, true);
    expect(xml).toContain('<pIBSUF>0.1000</pIBSUF>');
    expect(xml).toContain('<pIBSMun>0.9000</pIBSMun>');
    expect(xml).toContain('<pCBS>0.0000</pCBS>');
    expect(xml).toContain('<gTribSN>');
    expect(xml).toContain('<gCBSSN>');
    expect(xml).toContain('<pCBSSN>0.9000</pCBSSN>');
    expect(xml).toContain('<vCBSSN>0.90</vCBSSN>');
    expect(xml).not.toContain('<gIBSSN>');
    expect(xml).not.toContain('<pIBSSN>');
  });

  it('4) gIBSCBS complete + gTribSN complete', async () => {
    const xml = await assembleXml({
      crt: '1',
      tpRegimeIBSCBS: '1',
      cAtivSN: '01',
      ibscbs: {
        CST: '000',
        cClassTrib: '000001',
        gIBSCBS: gIBSCBSComplete(),
        gTribSN: gTribSNComplete(),
      },
    });

    expectGIBSCBSGroups(xml, true);
    expect(xml).toContain('<pIBSUF>0.1000</pIBSUF>');
    expect(xml).toContain('<pIBSMun>0.9000</pIBSMun>');
    expect(xml).toContain('<pCBS>0.9000</pCBS>');
    expect(xml).toContain('<gTribSN>');
    expect(xml).toContain('<gIBSSN>');
    expect(xml).toContain('<pIBSSN>0.1000</pIBSSN>');
    expect(xml).toContain('<vIBSSN>0.10</vIBSSN>');
    expect(xml).toContain('<gCBSSN>');
    expect(xml).toContain('<pCBSSN>0.9000</pCBSSN>');
    expect(xml).toContain('<vCBSSN>0.90</vCBSSN>');
  });

  it('5) gIBSCBS complete (non-zero CBS) + gTribSN only gCBSSN', async () => {
    const xml = await assembleXml({
      crt: '2',
      cAtivSN: '01',
      ibscbs: {
        CST: '000',
        cClassTrib: '000001',
        gIBSCBS: gIBSCBSComplete(),
        gTribSN: gTribSNCbsOnly(),
      },
    });

    expectGIBSCBSGroups(xml, true);
    expect(xml).toContain('<pCBS>0.9000</pCBS>');
    expect(xml).not.toContain('<pCBS>0.0000</pCBS>');
    expect(xml).toContain('<gTribSN>');
    expect(xml).toContain('<gCBSSN>');
    expect(xml).toContain('<pCBSSN>0.9000</pCBSSN>');
    expect(xml).toContain('<vCBSSN>0.90</vCBSSN>');
    expect(xml).not.toContain('<gIBSSN>');
    expect(xml).not.toContain('<pIBSSN>');
  });
});

describe('IBSCBS Simples Nacional supporting tags', () => {
  it('emits tpRegimeIBSCBS on emit', async () => {
    const xml = await assembleXml({ tpRegimeIBSCBS: '1' });

    expect(xml).toContain('<tpRegimeIBSCBS>1</tpRegimeIBSCBS>');
  });

  it('omits tpRegimeIBSCBS when not set', async () => {
    const xml = await assembleXml();

    expect(xml).not.toContain('<tpRegimeIBSCBS>');
  });

  it('emits cAtivSN on prod', async () => {
    const xml = await assembleXml({ cAtivSN: '01' });

    expect(xml).toContain('<cAtivSN>01</cAtivSN>');
  });

  it('omits cAtivSN when not set', async () => {
    const xml = await assembleXml();

    expect(xml).not.toContain('<cAtivSN>');
  });

  it('merges IBSCBSTot.gTribSN on PL_010 total', async () => {
    const xml = await assembleXml({
      ibscbs: {
        CST: '000',
        cClassTrib: '000001',
        gTribSN: gTribSNComplete(),
      },
      ibscbsTot: {
        vBCIBSCBS: '100.00',
        gTribSN: {
          vIBSSN: '0.10',
          vCBSSN: '0.90',
        },
      },
    });

    expect(xml).toContain('<IBSCBSTot>');
    expect(xml).toContain('<gTribSN>');
    expect(xml).toContain('<vIBSSN>0.10</vIBSSN>');
    expect(xml).toContain('<vCBSSN>0.90</vCBSSN>');
  });

  it('merges IBSCBSTot.gTribSN fields across successive totals', () => {
    const builder = NfeXmlBuilder.create(toolkit, undefined, Schemas.PL_010h)
      .infNFe({ versao: '4.00' })
      .ide(createValidIde())
      .emit(createValidEmit())
      .det(createValidItems(), (ctx, item) =>
        ctx
          .prod({
            cProd: item.code,
            cEAN: 'SEM GTIN',
            xProd: item.description,
            NCM: '00',
            CFOP: '5102',
            uCom: item.unit,
            qCom: item.quantity,
            vUnCom: item.price,
            vProd: item.total,
            cEANTrib: 'SEM GTIN',
            uTrib: item.unit,
            qTrib: item.quantity,
            vUnTrib: item.price,
            indTot: '1',
          })
          .icms({
            ICMS00: {
              orig: '1',
              CST: '00',
              modBC: '0',
              vBC: '100',
              pICMS: '18.0000',
              vICMS: '18.00',
            },
          })
          .pis({ PISNT: { CST: '08' } })
          .cofins({ COFINSNT: { CST: '08' } })
          .vItem({ vItem: '100.00' }),
      )
      .IBSCBSTot({
        vBCIBSCBS: '100.00',
        gTribSN: { vIBSSN: '0.10', vCBSSN: '0.50' },
      })
      .IBSCBSTot({
        gTribSN: { vIBSSN: '0.10', vCBSSN: '0.90' },
      })
      .transp(createValidTransp())
      .pag(createValidPag())
      .quiet();

    const result = builder.toObject();
    expectIsRight(result);
    expect(result.value.infNFe.total.IBSCBSTot?.gTribSN?.vIBSSN).toBe('0.10');
    expect(result.value.infNFe.total.IBSCBSTot?.gTribSN?.vCBSSN).toBe('0.90');
  });
});

describe('GTribSN DTO validation', () => {
  it('accepts gTribSN with only gCBSSN', () => {
    const dto = plainToInstance(GTribSN, {
      gCBSSN: { pCBSSN: '0.9000', vCBSSN: '0.90' },
    });

    expect(validateSync(dto)).toHaveLength(0);
  });

  it('accepts gTribSN with gIBSSN and gCBSSN', () => {
    const dto = plainToInstance(GTribSN, {
      gIBSSN: { pIBSSN: '0.1000', vIBSSN: '0.10' },
      gCBSSN: { pCBSSN: '0.9000', vCBSSN: '0.90' },
    });

    expect(validateSync(dto)).toHaveLength(0);
  });

  it('rejects gTribSN without gCBSSN', () => {
    const dto = plainToInstance(GTribSN, {
      gIBSSN: { pIBSSN: '0.1000', vIBSSN: '0.10' },
    });

    const errors = validateSync(dto);
    expect(errors.some((error) => error.property === 'gCBSSN')).toBe(true);
  });
});
