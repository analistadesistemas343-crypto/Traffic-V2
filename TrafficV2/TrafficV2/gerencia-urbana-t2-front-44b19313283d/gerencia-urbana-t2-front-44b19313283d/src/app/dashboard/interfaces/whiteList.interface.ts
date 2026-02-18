export interface IWhiteList {
    statusCode:  string;
    data:        WhiteList[];
    headers:     string[];
    count:       number;
    currentPage: number;
    nextPage:    null;
    prevPage:    null;
    lastPage:    number;
}

export interface WhiteList {
    Id:               number;
    Ciudad:           string;
    secretarie_id:    number;
    Placa:            string;
    "Fecha Creacion": Date;
}
