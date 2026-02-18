export interface Iinternal {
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
    rango:           any;
    fecha:           string;
    fecha_infraccion?: string;
    ciudad:          string;
    infraccion:      string;
    infraction_desc: string;
    estado:          string;
    placa:           string;
    // files:           File[];
}

export interface File {
    path:      string;
    status:    string;
    extension: string;
}
