export interface IRuntResponse {
    objVehiculoDto:             ObjVehiculoDto;
    contratoServicioClienteDTO: ContratoServicioClienteDTO;
    soatDTO:                    SoatDTO;
    objPersonaDto?:              objPersonaDto;   
    rtmDTO:                     RtmDTO;
    listaPropietarios:          ListaPropietario[];
}

export interface ContratoServicioClienteDTO {
    identificadorCliente:  string;
    servicio:              string;
    fechaConsumo:          string;
    activo:                boolean;
    cantidadConsumoActual: number;
    fechaInicioContrato:   Date;
    fechaFinContrato:      string;
}

export interface ListaPropietario {
    primerNombre:   string;
    segudoNombre:   string;
    primerApellido: string;
    segudoApellido: string;
    tipoDoc:        string;
    numDoc:         string;
    tipo:           string;
}

export interface ObjVehiculoDto {
    vehiculoPlaca:     string;
    idTipoVehiculo:    number;
    idClaseServicio:   number;
    nroMatricula:      string;
    marca:             string;
    modelo:            string;
    nroMotor:          string;
    serie:             string;
    idSecretaria:      string;
    empresaAfiliadora: string;
    nitEmpresa:        string;
}

export interface RtmDTO {
    vigente:  boolean;
    requiere: boolean;
}

export interface SoatDTO {
    vigente: boolean;
    fExpide: string;
    fVence:  string;
    fInicio: string;
    noSoat:  string;
}

export interface objPersonaDto {
    idtipodocumento:     string;
    nroDocumentoPersona: number;
    idMunicipio:         number;
    primerNombre:        string;
    segudoNombre:        string;
    primerApellido:      string;
    segudoApellido:      string;
    telefono:            string;
    celular:             string;
    email:               string;
    edad:                string;
    dirección:           string;
    tipoPropiedad:       string;
}
// {
//     "objVehiculoDto": {
//         "vehiculoPlaca": "KTU255",
//         "idTipoVehiculo": 1,
//         "idClaseServicio": 1,
//         "nroMatricula": "10029015702",
//         "marca": "RENAULT",
//         "modelo": "2022",
//         "nroMotor": "J759Q114549",
//         "serie": "9FB5SR0EGNM209305",
//         "idSecretaria": "25214001",
//         "empresaAfiliadora": "STRIA TTEyMOV CUNDINAMARCA/COTA",
//         "nitEmpresa": "83003175701"
//     },
//     "contratoServicioClienteDTO": {
//         "identificadorCliente": "900649817",
//         "servicio": "ConsultaComparendera",
//         "fechaConsumo": "Sun Sep 17 10:12:39 COT 2023",
//         "activo": true,
//         "cantidadConsumoActual": 1463333,
//         "fechaInicioContrato": "2023-05-02",
//         "fechaFinContrato": ""
//     },
//     "soatDTO": {
//         "vigente": true,
//         "fExpide": "17/04/2023",
//         "fVence": "28/04/2024",
//         "fInicio": "29/04/2023",
//         "noSoat": "33309341"
//     },
//     "rtmDTO": {
//         "vigente": false,
//         "requiere": false
//     },
//     "listaPropietarios": [
//         {
//             "primerNombre": "WALTHER",
//             "segudoNombre": "ALBERTO",
//             "primerApellido": "GARZON",
//             "segudoApellido": "RODRIGUEZ",
//             "tipoDoc": "C",
//             "numDoc": "1016080453",
//             "tipo": "PROPIO"
//         }
//     ]
// }