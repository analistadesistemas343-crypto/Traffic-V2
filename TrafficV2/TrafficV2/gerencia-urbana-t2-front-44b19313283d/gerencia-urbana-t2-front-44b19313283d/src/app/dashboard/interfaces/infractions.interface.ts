
export interface IInfraction {
    statusCode:  string;
    data:        Infraction[];
    headers:     string[];
    count:       number;
    currentPage: number;
    nextPage:    null;
    prevPage:    null;
    lastPage:    number;
}

export interface Infraction {
    Id:                number;
    Codigo:            string;
    Descripción:       string;
    Valor:             string;
    Intervalo_de_dias: string;
    Creado:            Date;
}

