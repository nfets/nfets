import type {
  Client,
  EnvironmentCode,
  NFeTsError,
  RequestConfig,
  SignedEntity,
  StateCode,
  Transmitter,
  TransmitterOptions,
} from '@nfets/core/domain';
import type { Either } from '@nfets/core/shared/either';
import type {
  ConsultStatusPayload,
  ConsultStatusRequest,
  ConsultStatusResponse,
} from '../services/consult-status';
import type {
  InutilizacaoPayload,
  InutilizacaoRequest,
  InutilizacaoResponse,
} from '../services/inutilizacao';
import type {
  ConsultaProtocoloPayload,
  ConsultaProtocoloRequest,
  ConsultaProtocoloResponse,
} from '../services/consulta-protocolo';
import type {
  AutorizacaoPayload,
  AutorizacaoRequest,
  AutorizacaoResponse,
} from '../services/autorizacao';
import type {
  RetAutorizacaoPayload,
  RetAutorizacaoRequest,
  RetAutorizacaoResponse,
} from '../services/ret-autorizacao';
import type {
  EventoLotePayload,
  EventoLoteRequest,
  EventoLoteResponse,
  EventoPayload,
  EventoRequest,
  EventoResponse,
} from '../services/evento';
import type {
  ConsultaCadastroPayload,
  ConsultaCadastroRequest,
  ConsultaCadastroResponse,
} from '../services/consulta-cadastro';
import type {
  DistribuicaoDFePayload,
  DistribuicaoDFeRequest,
  DistribuicaoDFeResponse,
} from '../services/distribuicao-dfe';

import type { Schema } from './schemas';
import type { ServiceOptions, WebserviceForService } from './services';
import type { NFe } from '../nfe/nfe';

export interface ContingencyOptions {
  xJust: string;
  dhCont: string;
}

export interface NfeTransmitterOptions extends TransmitterOptions {
  cUF: StateCode | '91' | '92';
  schema?: Schema;
  tpAmb: EnvironmentCode;
  contingency?: ContingencyOptions;
  timeout?: number;
}

export interface NfeTransmitter extends Transmitter<NfeRemoteClient> {
  service<
    WS extends Record<string, unknown>,
    O extends Record<string, unknown>,
    S extends StateCode,
    E extends EnvironmentCode,
    K extends ServiceOptions<WS, O, S, E>['service'],
  >(
    options: ServiceOptions<WS, O, S, E, K>,
  ): WebserviceForService<WS, O, S, E, K>;
  configure(options: NfeTransmitterOptions): NfeTransmitter;
  consultStatus(
    payload: ConsultStatusPayload,
  ): Promise<Either<NFeTsError, ConsultStatusResponse>>;
  inutilizacao(
    payload: InutilizacaoPayload,
  ): Promise<Either<NFeTsError, InutilizacaoResponse>>;
  consultaProtocolo(
    payload: ConsultaProtocoloPayload,
  ): Promise<Either<NFeTsError, ConsultaProtocoloResponse>>;
  autorizacao<E extends NFe, T extends SignedEntity<E> | SignedEntity<E>[]>(
    payload: AutorizacaoPayload<E, T>,
  ): Promise<Either<NFeTsError, AutorizacaoResponse>>;
  retAutorizacao(
    payload: RetAutorizacaoPayload,
  ): Promise<Either<NFeTsError, RetAutorizacaoResponse>>;
  recepcaoEvento<T>(
    payload: EventoPayload<T>,
  ): Promise<Either<NFeTsError, EventoResponse>>;
  recepcaoEventoLote<T>(
    payload: EventoLotePayload<T>,
  ): Promise<Either<NFeTsError, EventoLoteResponse>>;
  consultaCadastro(
    payload: ConsultaCadastroPayload,
  ): Promise<Either<NFeTsError, ConsultaCadastroResponse>>;
  distribuicaoDFe(
    payload: DistribuicaoDFePayload,
  ): Promise<Either<NFeTsError, DistribuicaoDFeResponse>>;
}

export interface NfeRemoteClient extends Client {
  nfeStatusServicoNF(
    args: ConsultStatusRequest,
    opt?: RequestConfig,
  ): Promise<ConsultStatusResponse>;
  nfeInutilizacaoNF(
    args: InutilizacaoRequest,
    opt?: RequestConfig,
  ): Promise<InutilizacaoResponse>;
  NFeInutilizacao(
    args: InutilizacaoRequest,
    opt?: RequestConfig,
  ): Promise<InutilizacaoResponse>;
  nfeConsultaNF(
    args: ConsultaProtocoloRequest,
    opt?: RequestConfig,
  ): Promise<ConsultaProtocoloResponse>;
  NFeConsultaNF(
    args: ConsultaProtocoloRequest,
    opt?: RequestConfig,
  ): Promise<ConsultaProtocoloResponse>;
  nfeAutorizacaoLote<
    E extends NFe,
    T extends SignedEntity<E> | SignedEntity<E>[],
  >(
    args: AutorizacaoRequest<E, T>,
    opt?: RequestConfig,
  ): Promise<AutorizacaoResponse>;
  NFeAutorizacaoLote<
    E extends NFe,
    T extends SignedEntity<E> | SignedEntity<E>[],
  >(
    args: AutorizacaoRequest<E, T>,
    opt?: RequestConfig,
  ): Promise<AutorizacaoResponse>;
  nfeRetAutorizacaoLote(
    args: RetAutorizacaoRequest,
    opt?: RequestConfig,
  ): Promise<RetAutorizacaoResponse>;
  nfeRetAutorizacao(
    args: RetAutorizacaoRequest,
    opt?: RequestConfig,
  ): Promise<RetAutorizacaoResponse>;
  nfeRecepcaoEvento<T>(
    args: EventoRequest<T> | EventoLoteRequest<T>,
    opt?: RequestConfig,
  ): Promise<EventoResponse>;
  nfeRecepcaoEventoNF<T>(
    args: EventoRequest<T> | EventoLoteRequest<T>,
    opt?: RequestConfig,
  ): Promise<EventoResponse>;
  NFeRecepcaoEvento<T>(
    args: EventoRequest<T> | EventoLoteRequest<T>,
    opt?: RequestConfig,
  ): Promise<EventoResponse>;
  consultaCadastro(
    args: ConsultaCadastroRequest,
    opt?: RequestConfig,
  ): Promise<ConsultaCadastroResponse>;
  consultaCadastro4(
    args: ConsultaCadastroRequest,
    opt?: RequestConfig,
  ): Promise<ConsultaCadastroResponse>;
  ConsultaCadastro(
    args: ConsultaCadastroRequest,
    opt?: RequestConfig,
  ): Promise<ConsultaCadastroResponse>;
  nfeDistDFeInteresse(
    args: DistribuicaoDFeRequest,
    opt?: RequestConfig,
  ): Promise<DistribuicaoDFeResponse>;
}
