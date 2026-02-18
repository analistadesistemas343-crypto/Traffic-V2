export interface ICameras {
    statusCode:  string;
    data:        Camera[];
    headers:     string[];
    count:       number;
    currentPage: number;
    nextPage:    null;
    prevPage:    null;
    lastPage:    number;
}

export interface Camera {
    Id:            number;
    Codigo:        string;
    Nombre:        string;
    Url:           string;
    Estado:        boolean;
    Tipo_Estado:   string;
    Vel_max:       string;
    Ciudad:        string;
    FechaCreacion: Date;
}
