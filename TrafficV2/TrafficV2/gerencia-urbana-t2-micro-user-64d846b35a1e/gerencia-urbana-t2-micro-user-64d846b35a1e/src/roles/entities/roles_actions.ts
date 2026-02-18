import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn } from "typeorm";
import { Role } from './role.entity';
import { Actions } from "../../actions/entities/action.entity";



@Entity('actions_role')
export class RolesActions {


    @PrimaryColumn({ name: 'actions_id' })
    actions_id: number;

    @PrimaryColumn({ name: 'role_id' })
    role_id: number;

    @ManyToOne(
        () => Role,
        role => role.actions,
        { onDelete: 'NO ACTION', onUpdate: 'NO ACTION' }
    )
    @JoinColumn([{ name: 'role_id', referencedColumnName: 'id', foreignKeyConstraintName: 'actions_role_role_id_fkey' }])
    role: Role[];

    @ManyToOne(
        () => Actions,
        action => action.role,
        { onDelete: 'NO ACTION', onUpdate: 'NO ACTION' }
    )
    @JoinColumn([{ name: 'actions_id', referencedColumnName: 'id', foreignKeyConstraintName: 'actions_role_actions_id_fkey' }])
    actions: Actions[];

}