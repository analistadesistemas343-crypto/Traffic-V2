export interface IreponseRunt {
    objVehiculoDto:             ObjVehiculoDto;
    objPersonaDto:              ObjPersonaDto;
    contratoServicioClienteDTO: ContratoServicioClienteDTO;
    soatDTO:                    SoatDTO;
    rtmDTO:                     RtmDTO;
    listaPropietarios:          ListaPropietario[];
}

export interface ContratoServicioClienteDTO {
    identificadorCliente:  string;
    servicio:              string;
    fechaConsumo:          string;
    activo:                boolean;
    cantidadConsumoActual: number;
    fechaInicioContrato:   string;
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

export interface ObjPersonaDto {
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
    tipoVehTraffic:    any;
    claseServiTraffic: any;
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
