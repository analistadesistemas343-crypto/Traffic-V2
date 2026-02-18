export interface ISecretaries {
    statusCode:  string;
    data:        Secretarias[];
    headers:     string[];
    count:       number;
    currentPage: number;
    nextPage:    null;
    prevPage:    null;
    lastPage:    number;
}

export interface Secretarias {
    Id:               number;
    Nombre:           string;
    Direccion:        string;
    Email:            string;
    Telefono:         string;
    Email_Comparecer: string;
    Pagina:           string;
    Por_Comparecer:   string;
    Ciudad:           string;
    Creado:           Date;
    settings:         Settings;
    nit:              string;
}

export interface Settings {
    city:             string;
    page:             string;
    files:            any[];
    email_2:          string;
    comparecer:       string;
    days_attentions:  string;
    working_hours_am: string;
    working_hours_pm: string;
}
