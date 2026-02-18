export interface IResponseSecretaries {
    statusCode:  string;
    data:        ISecretaries[];
    headers:     string[];
    count:       number;
    currentPage: number;
    nextPage:    null;
    prevPage:    null;
    lastPage:    number;
}

export interface ISecretaries {
    Id:                number;
    Nombre: string;
    Direccion:    string;
    Email:             string;
    Telefono:               string;
    'Email Comparecer':            string;
    Pagina:            string;
    'Por Comparecer':            string;
    Ciudad:            string;
    Creado:            Date;
}

export interface IResponseSecretariesCreateOrUpdate {
    action: string;
    data:   ISecretariesCreate;
}

export interface ISecretariesCreate {
    name:                  string;
    last_name:             string;
    city:                  string;
    identification_type:    string;
    identification_number: string;
    email:                 string;
    role_id:               string;
    files:                 [];
}


export interface ICitys {
    letter: string;
    names: string[];
}