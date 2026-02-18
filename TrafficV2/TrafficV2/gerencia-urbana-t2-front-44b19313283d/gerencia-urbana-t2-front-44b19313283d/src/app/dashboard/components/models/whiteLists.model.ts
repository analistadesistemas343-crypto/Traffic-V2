import { IRoleActionsStyle } from '../../interfaces/IroleActions.interface';

export const createWhiteList: IRoleActionsStyle = {
    message: 'Agregar Vehiculo',
    icon: 'add_circle',
    messageButton: 'Crear',
    action: 'create',
    styleButton: 'btn-primary btn-raised btn-round'
};


export const editWhiteList: IRoleActionsStyle = {
    message: 'Editar Vehiculo',
    icon: 'manage_accounts',
    messageButton: 'Guardar',
    action: 'edit',
    styleButton: 'btn-info btn-sm'
};