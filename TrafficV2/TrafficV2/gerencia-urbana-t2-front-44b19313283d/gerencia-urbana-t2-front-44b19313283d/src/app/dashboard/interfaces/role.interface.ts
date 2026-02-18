export interface IRole {
    name: string;
    status?: boolean;
    isAgent?: boolean;
    actions?: any[]; 
}

export interface IResponseRole {
    statusCode:  string;
    data:        Datum[];
    headers:     string[];
    count?:       number;
    currentPage?: number;
    nextPage?:    number;
    prevPage?:    number;
    lastPage?:    number;
}

interface Datum {
    id:      number;
    Nombre:  string;
    Estatus: boolean;
    status:  boolean;
}

export interface IRoleGetAll {
    id: number;
    Nombre: string;
    Estatus: boolean;
    status: boolean;
}

export interface IResponseRoleCreateOrUpdate {
    action: string;
    data:   Data;
}

export interface Data {
    id:      number;
    rolName: string;
    status:  boolean;
    isAgent: boolean;
    actions: any[];
}
