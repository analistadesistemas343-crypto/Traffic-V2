import { createReducer, on, Action } from '@ngrx/store';
import { ISubpoenaReport } from '../../interfaces/ISubpoenaReport.interface';
import { crearReportsSubpoenasSuccess, crearReportsSubpoenas, resetPostBody } from '../actions/reports.actions';


export interface State {
    reportSubpoena: ISubpoenaReport;
}

const subPoenaReportDefault: ISubpoenaReport = {
    statusCode: '',
    data: [
        {
            "subpoenaid": 214,
            "creationdate":  "new Date()",
            "settingsubpoena": {
                "date": new Date(),
                "files": [
                    {
                        "path": "",
                        "type": "D02",
                        "file_type": "image/jpeg",
                        "original_file_name": "1686948013571.xml.aux.jpg"
                    },
                    {
                        "path": "",
                        "type": "D02_1697497261_2",
                        "file_type": "image/jpeg",
                        "original_file_name": "1686948013571.xml.jpg"
                    },
                    {
                        "path": "",
                        "status": "ok",
                        "extension": "pdf"
                    }
                ],
                "hour_minute": "3:20 AM"
            },
            "statesubpoena": 2,
            "causerejected": "",
            "cameraid": "",
            "cameraname": "",
            "usernameagent": "",
            "useridentificationnumberagent": "",
            "infractioncode": "",
            "infractiondescription": "CONDUCIR SIN PORTAR LOS SEGUROS ORDENADOS POR LA LEY (SEGUN CONSULTA R",
            "infractionvalue": "",
            "infractorname": "",
            "infractorlastnames": "",
            "inforinfractor": {
                "edad": "",
                "email": "N",
                "celular": "",
                "telefono": "",
                "dirección": "",
                "idMunicipio": 11001000,
                "primerNombre": "",
                "segudoNombre": "",
                "tipoPropiedad": "",
                "primerApellido": "",
                "segudoApellido": "",
                "idtipodocumento": "",
                "nroDocumentoPersona": 1016080453
            },
            "namesecretarie": "SECRETARIA DE TRÁNSITO Y TRANSPORTE DE CÚCUTA",
            "citysecretarie": "Cúcuta"
        }
    ],
    report: [
        [
            "Creado",
            "Certificado",
            "Por Certificar",
            "Rechazado"
        ],
        [
            5,
            2,
            2,
            30
        ]
    ],
    headers: [
        'select', 'subpoenaid', 'range_id', 'fecha_infraccion', 'creationdate'
    ],
    count: 1,
    currentPage: 1,
    nextPage: null,
    prevPage: null,
    lastPage: 1
}


export const subpoenaReportInitialState: State = {
    reportSubpoena: subPoenaReportDefault
}


const _reportSubpoena = createReducer( subpoenaReportInitialState,

    
    on( crearReportsSubpoenas, (state, {body, limit, offset}) => ({  
        ...state,
        body: body,
        limit: limit,
        offset: offset
    })),
    
    on(crearReportsSubpoenasSuccess, (state, {reportSubpoena}) => ({
        ...state,
        // body,
        reportSubpoena
    })),

    on(resetPostBody, state => ({
        ...state,
        body: {}// Reset the post body
    })),
)

export function reportSubpoena(state:any, action: Action) {
    return _reportSubpoena(state, action);
}