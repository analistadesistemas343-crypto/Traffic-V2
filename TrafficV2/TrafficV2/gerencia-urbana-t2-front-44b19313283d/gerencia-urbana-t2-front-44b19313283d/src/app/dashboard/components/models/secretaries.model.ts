import { IRoleActionsStyle } from '../../interfaces/IroleActions.interface';

export const createSecretarie: IRoleActionsStyle = {
    message: 'Agregar Secretaria',
    icon: 'add_circle',
    messageButton: 'Crear',
    action: 'create',
    styleButton: 'btn-primary btn-raised btn-round'
};


export const editSecretarie: IRoleActionsStyle = {
    message: 'Editar Secretaria',
    icon: 'manage_accounts',
    messageButton: 'Guardar',
    action: 'edit',
    styleButton: 'btn-info btn-sm'
};