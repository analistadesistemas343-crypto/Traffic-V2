import { IRoleActionsStyle } from '../../interfaces/IroleActions.interface';

export const createInfractions: IRoleActionsStyle = {
    message: 'Agregar Infraccion',
    icon: 'add_circle',
    messageButton: 'Crear',
    action: 'create',
    styleButton: 'btn-primary btn-raised btn-round'
};


export const editInfractions: IRoleActionsStyle = {
    message: 'Editar Infraccion',
    icon: 'manage_accounts',
    messageButton: 'Guardar',
    action: 'edit',
    styleButton: 'btn-info btn-sm'
};