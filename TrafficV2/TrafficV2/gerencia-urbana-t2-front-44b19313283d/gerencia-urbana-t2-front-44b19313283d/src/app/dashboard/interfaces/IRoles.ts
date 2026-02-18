export interface IRoles {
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
    id:      number;
    Nombre:  string;
    Estatus: string;
    status:  boolean;
    actions: Action[];
}

export interface Action {
    id:        number;
    items:     Item[];
    prefix:    string;
    expanded:  boolean;
    fullName:  string;
    selected?: boolean;
}

export interface Item {
    id:       number;
    prefix:   string;
    fullName: string;
    selected: boolean;
}
