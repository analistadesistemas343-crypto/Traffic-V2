import { IRoleActionsStyle } from '../../interfaces/IroleActions.interface';

export const createRange: IRoleActionsStyle = {
    message: 'Agregar Rango',
    icon: 'add_circle',
    messageButton: 'Crear',
    action: 'create',
    styleButton: 'btn-primary btn-raised btn-round'
};


export const editRange: IRoleActionsStyle = {
    message: 'Editar Rango',
    icon: 'manage_accounts',
    messageButton: 'Guardar',
    action: 'edit',
    styleButton: 'btn-info btn-sm'
};