export interface IReponseSubpoenaMoviliza {
    id:                    number;
    placa:                 string;
    fechaInfraccion:       Date;
    fechaCreacion:         string;
    ciudad:                string;
    infraccion:            string;
    usuario:               string;
    rango:                 string;
    baseSubpoena:          number;
    estado:                string;
    horaFechaInfraccion:   string;
    infractionDescription: string;
    files:                 File[];
    infractionsInfo:       InfractionsInfo;
    secretariaID:          number;
    rangoID:               number;
    inforinfractor:        Inforinfractor;
    infoVehicle:           InfoVehicle;
    agent_plate:           string;
    infractionValue:       string;
}

export interface File {
    path:              string;
    type?:             string;
    fileType?:         string;
    originalFileName?: string;
    status?:           string;
    extension?:        string;
}

export interface InfoVehicle {
    marca:             string;
    serie:             string;
    modelo:            string;
    nroMotor:          string;
    nitEmpresa:        string;
    idSecretaria:      string;
    nroMatricula:      string;
    vehiculoPlaca:     string;
    idTipoVehiculo:    number;
    tipoVehTraffic:    Traffic;
    idClaseServicio:   number;
    claseServiTraffic: Traffic;
    empresaAfiliadora: string;
}

export interface Traffic {
    id:          number;
    pdfID?:      number;
    simitID:     number;
    description: string;
    idPDF?:      number;
}

export interface Inforinfractor {
    edad:                string;
    email:               string;
    celular:             string;
    telefono:            string;
    dirección:           string;
    idMunicipio:         number;
    primerNombre:        string;
    segudoNombre:        string;
    tipoPropiedad:       string;
    primerApellido:      string;
    segudoApellido:      string;
    idtipodocumento:     string;
    nroDocumentoPersona: number;
}

export interface InfractionsInfo {
    idInfractions:    number;
    rangeInfractions: string;
}
