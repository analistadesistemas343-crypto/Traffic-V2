import { IRoleActionsStyle } from '../../interfaces/IroleActions.interface';

export const editRole: IRoleActionsStyle = {
    message: 'Editar Rol',
    icon: 'edit',
    messageButton: 'Guardar',
    action: 'edit',
    styleButton: 'btn-info btn-sm'
};

export const createRole: IRoleActionsStyle = {
    message: 'Agregar Rol',
    icon: 'add_circle',
    messageButton: 'Crear',
    action: 'create',
    styleButton: 'btn-primary btn-raised btn-round'
};