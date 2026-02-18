export interface ISubpoenaReport {
    statusCode:  string;
    data:        Datum[];
    report:      any[];
    headers:     string[];
    count:       number;
    currentPage: number;
    nextPage:    null;
    prevPage:    null;
    lastPage:    number;
}

export interface Datum {
    subpoenaid:                    number;
    creationdate:                  string;
    settingsubpoena:               Settingsubpoena;
    statesubpoena:                 number;
    causerejected:                 string;
    cameraid:                      string;
    cameraname:                    string;
    usernameagent:                 string;
    useridentificationnumberagent: string;
    infractioncode:                string;
    infractiondescription:         string;
    infractionvalue:               string;
    infractorname:                 string;
    infractorlastnames:            string;
    inforinfractor:                Inforinfractor;
    namesecretarie:                string;
    citysecretarie:                string;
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

export interface Settingsubpoena {
    date:        Date;
    files:       File[];
    hour_minute: string;
}

export interface File {
    path:                string;
    type?:               string;
    file_type?:          string;
    original_file_name?: string;
    status?:             string;
    extension?:          string;
}
