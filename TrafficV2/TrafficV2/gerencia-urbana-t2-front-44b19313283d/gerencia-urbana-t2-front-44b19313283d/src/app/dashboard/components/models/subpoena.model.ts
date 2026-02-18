import { IRoleActionsStyle } from '../../interfaces/IroleActions.interface';

export const createSubpoena: IRoleActionsStyle = {
    message: 'Agregar Comparendo',
    icon: 'add_circle',
    messageButton: 'Crear',
    action: 'create',
    styleButton: 'btn-primary btn-raised btn-round'
};


export const editSubpoena: IRoleActionsStyle = {
    message: 'Editar Comparendo',
    icon: 'manage_accounts',
    messageButton: 'Guardar',
    action: 'edit',
    styleButton: 'btn-info btn-sm'
};

export const verPdf: IRoleActionsStyle = {
    message: 'Ver Pdf',
    icon: 'add_circle',
    messageButton: 'Crear',
    action: 'create',
    styleButton: 'btn-primary btn-raised btn-round'
};

export const createSubpoenaByCertify: IRoleActionsStyle = {
    message: 'Ver comparendos por ceritficar',
    icon: 'add_circle',
    messageButton: 'Crear',
    action: 'create',
    styleButton: 'btn-primary btn-raised btn-round'
};

export const createSubpoenaCertified: IRoleActionsStyle = {
    message: 'Ver comparendos certificados',
    icon: 'add_circle',
    messageButton: 'Crear',
    action: 'create',
    styleButton: 'btn-primary btn-raised btn-round'
};