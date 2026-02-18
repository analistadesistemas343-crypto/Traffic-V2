import { IRoleActionsStyle } from '../../interfaces/IroleActions.interface';

export const createCamera: IRoleActionsStyle = {
    message: 'Agregar Camara',
    icon: 'add_circle',
    messageButton: 'Crear',
    action: 'create',
    styleButton: 'btn-primary btn-raised btn-round'
};


export const editCamera: IRoleActionsStyle = {
    message: 'Editar Camara',
    icon: 'manage_accounts',
    messageButton: 'Guardar',
    action: 'edit',
    styleButton: 'btn-info btn-sm'
};