export interface IResponseUser {
    statusCode:  string;
    data:        IUser[];
    headers:     string[];
    count:       number;
    currentPage: number;
    nextPage:    null;
    prevPage:    null;
    lastPage:    number;
}

export interface IUser {
    Id:                number;
    "Nombre Completo": string;
    Identificacion:    string;
    Email:             string;
    Rol:               string;
    Creado:            Date;
    Activo:            boolean;
}



export interface IResponseUserCreateOrUpdate {
    action: string;
    data:   IUserCreate;
}

export interface IUserCreate {
    name:                  string;
    last_name:             string;
    city:                  string;
    identification_type:    string;
    identification_number: string;
    email:                 string;
    role_id:               string;
    files:                 [];
}