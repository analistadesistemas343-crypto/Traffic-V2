import { IRoleActionsStyle } from '../../interfaces/IroleActions.interface';



export const createUser: IRoleActionsStyle = {
    message: 'Agregar Usuario',
    icon: 'person_add',
    messageButton: 'Crear',
    action: 'create',
    styleButton: 'btn-primary btn-raised btn-round'
};


export const editUser: IRoleActionsStyle = {
    message: 'Editar Usuario',
    icon: 'manage_accounts',
    messageButton: 'Guardar',
    action: 'edit',
    styleButton: 'btn-info btn-sm'
};