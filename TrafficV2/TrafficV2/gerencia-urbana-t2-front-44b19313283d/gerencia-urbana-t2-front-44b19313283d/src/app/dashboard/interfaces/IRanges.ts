export interface IRanges {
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
    Id:            number;
    Rango_Inicial: string;
    Rango_Final:   string;
    Estado:        boolean;
    FechaCreacion: Date;
    rangos:        Rango[];
}

export interface Rango {
    id:            number;
    used:          boolean;
    number:        string;
    created:       Date;
    excluded:      boolean;
    id_comparendo: null;
}
