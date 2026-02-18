export interface IMovilizaReponse {
    statusCode:  string;
    data:        Datum[];
    headers:     string[];
    count:       number;
    currentPage: number;
    nextPage:    null;
    prevPage:    null;
    lastPage:    number;
}

export interface Datum {
    Id:               number;
    Placa:            string;
    fecha_infraccion: Date;
    fecha_creacion:   string;
    Ciudad:           string;
    Infraccion:       string;
    Estado:           string;
    id_moviliza:      string;
    cargado_status:   string;
    desc_moviliza:    string;
}
