export class IUserReponse {
    statusCode:  string;
    data:        UserData[];
    headers:     string[];
    count:       number;
    currentPage: number;
    nextPage:    null;
    prevPage:    null;
    lastPage:    number;
}

export interface UserData {
    Id:                  number;
    Nombre_Completo:     string;
    Identificacion_type: string;
    Identificacion:      string;
    Email:               string;
    Rol:                 string;
    Rol_id:              number;
    Secretarie:          string;
    Secretarie_id:       number;
    Creado:              Date;
    Estatus:             string;
    Activo:              boolean;
    Es_agente:           boolean;
    files:               File[];
    nombre_apellido:     NombreApellido;
}

export interface File {
    id:                 number;
    type:               string;
    path:               string;
    filetype:           string;
    filename:           string;
    folderS3:           string;
    original_file_name: string;
}

export interface NombreApellido {
    name:      string;
    last_name: string;
}