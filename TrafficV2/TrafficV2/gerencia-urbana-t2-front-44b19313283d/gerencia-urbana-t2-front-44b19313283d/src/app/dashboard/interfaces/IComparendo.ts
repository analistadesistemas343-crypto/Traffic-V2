export interface IComparendo {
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
    fecha_infraccion: string;
    fecha_creacion:   Date;
    Ciudad:           string;
    Infraccion:       string;
    Usuario:          string;
    needsRetry?:      boolean;
}
