// export interface User {
//     email: string;
//     role:  Role;
// }

// export interface Role {
//     id:     number;
//     name:   string;
//     status: boolean;
// }


export interface User {
    email: string;
    role:  Role;
    menu:  Menu[];
}

export interface Menu {
    path:     string;
    title:    string;
    type:     string;
    icontype: string;
    collapse: string;
    children: Child[];
    actions:  Action[];
}

export interface Action {
    id:       number;
    prefix:   string;
    fullName: string;
    selected: boolean;
}

export interface Child {
    path:     string;
    title:    string;
    icontype: string;
}

export interface Role {
    id:     number;
    name:   string;
    status: boolean;
}