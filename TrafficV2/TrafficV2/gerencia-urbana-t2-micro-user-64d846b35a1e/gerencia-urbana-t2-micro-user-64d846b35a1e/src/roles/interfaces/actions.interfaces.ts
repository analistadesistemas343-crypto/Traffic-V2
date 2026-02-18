
export interface IActionsRole {
    text:     string;
    value:    number;
    children: Child[];
}

export interface Child {
    text:    string;
    value:   number;
    checked: boolean;
}


export interface IActions {
    actions: Action[];
}

export interface Action {
    parent:  string;
    actions: Actions;
}

export interface Actions {
    id:       number;
    fullName: string;
    prefix:   string;
    selected: boolean;
}