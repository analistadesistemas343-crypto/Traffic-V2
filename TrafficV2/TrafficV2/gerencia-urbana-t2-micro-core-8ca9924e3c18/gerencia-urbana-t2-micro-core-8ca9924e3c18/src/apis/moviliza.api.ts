import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { catchError, retry } from 'rxjs/operators';
import { handleDbException } from '../helpers/funtions';

const SOAP_ENVELOPE_NS = 'http://schemas.xmlsoap.org/soap/envelope/';
const TNS = 'http://soap.value.contravencional.consycom.com.co/';

/**
 * Parsea la respuesta SOAP de Moviliza (XML) y extrae el bloque <return> como JSON.
 * Así cuando cargados=0 se puede leer descripcion (mensaje de error) en la app.
 */
function parseSoapReturnToJson(xml: string): { return: Record<string, string> } {
  if (typeof xml !== 'string') {
    return { return: {} };
  }
  const returnMatch = xml.match(/<return>([\s\S]*?)<\/return>/i);
  if (!returnMatch) {
    return { return: {} };
  }
  const inner = returnMatch[1];
  const obj: Record<string, string> = {};
  const tagRegex = /<(\w+)>([\s\S]*?)<\/\1>/g;
  let m: RegExpExecArray | null;
  while ((m = tagRegex.exec(inner)) !== null) {
    obj[m[1]] = m[2].trim();
  }
  return { return: obj };
}

function escapeXml(value: string): string {
  if (value == null) return '';
  const s = String(value);
  const normalized = s === 'undefined' || s === 'null' ? '' : s;
  return normalized
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildXmlFromObject(obj: Record<string, unknown>): string {
  const parts: string[] = [];
  for (const [key, value] of Object.entries(obj)) {
    if (value !== null && value !== undefined && typeof value === 'object' && !Array.isArray(value)) {
      parts.push(`<${key}>${buildXmlFromObject(value as Record<string, unknown>)}</${key}>`);
    } else {
      parts.push(`<${key}>${escapeXml(value == null ? '' : String(value))}</${key}>`);
    }
  }
  return parts.join('');
}

/**
 * Construye envelope SOAP para este servicio (WSDL).
 * Body -> <tns:recibirComparendo><cargaArchivoComparendos>...</cargaArchivoComparendos></tns:recibirComparendo>
 */
function buildSoapEnvelopeForComparendo(comparendoIn: Record<string, unknown>): string {
  const innerXml = buildXmlFromObject(comparendoIn);

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<soap:Envelope xmlns:soap="${SOAP_ENVELOPE_NS}" xmlns:tns="${TNS}">`,
    '<soap:Body>',
    '<tns:recibirComparendo>',
    `<cargaArchivoComparendos>${innerXml}</cargaArchivoComparendos>`,
    '</tns:recibirComparendo>',
    '</soap:Body>',
    '</soap:Envelope>',
  ].join('');
}

@Injectable()
export class MovilizaApi {
  private readonly logger = new Logger(MovilizaApi.name);
  private url = process.env.MOVILIZA_API;

  constructor(private readonly httpService: HttpService) {}

  public async sendToMoliza(body: Record<string, unknown>) {
    const baseUrl = (this.url ?? '').replace(/\?wsdl.*$/i, '').replace(/\?$/, '');

    try {
      if (process.env.CREATE_IN_MOVILIZA !== 'true') {
        return {
          return: {
            archivo: 'Comparendo',
            cargados: '1',
            consecutivoCarga: '1696871744351',
            descripcion: 'Carga Exitosa',
            idFuncionario: 'cucutaws',
            idSecretaria: '54001000',
          },
        };
      }

      const comparendoIn =
        (body?.['cargaArchivoComparendos'] as Record<string, unknown>) ?? body;

      const soapXml = buildSoapEnvelopeForComparendo(comparendoIn);
      this.logger.debug(`SOAP XML:\n${soapXml}`);

      const headers: Record<string, string> = {
        'Content-Type': 'text/xml; charset=utf-8',
        SOAPAction: process.env.MOVILIZA_SOAP_ACTION ?? '',
      };

      const response$ = this.httpService
        .post(baseUrl, soapXml, {
          headers,
          timeout: 30_000,
          validateStatus: () => true,
        })
        .pipe(
          retry(2),
          catchError((err) => {
            throw err;
          }),
        );

      const res = await firstValueFrom(response$);

      if (res.status >= 400) {
        this.logger.error(`Moviliza HTTP ${res.status}: ${res.data}`);
        throw new Error(`Moviliza HTTP ${res.status}`);
      }

      const data = typeof res.data === 'string' ? res.data : String(res.data ?? '');
      return parseSoapReturnToJson(data);
    } catch (error) {
      this.logger.error('Error en la consulta a moviliza: ' + (error?.message ?? error));
      handleDbException(error);
      throw error;
    }
  }
}
