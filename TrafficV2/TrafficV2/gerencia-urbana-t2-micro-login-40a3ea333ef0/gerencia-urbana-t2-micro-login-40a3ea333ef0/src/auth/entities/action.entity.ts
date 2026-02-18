import { Column, Entity, JoinTable, ManyToMany, PrimaryGeneratedColumn } from "typeorm";
// import { Role } from '../../roles/entities/role.entity';
import { Role } from './role.entity';

@Entity({ name: 'actions' , synchronize: false})
export class Actions {

    @PrimaryGeneratedColumn({
        type: 'smallint',
        primaryKeyConstraintName: 'actions_unique'
    })
    id: number;

    @Column('jsonb',{
        nullable: false
    })
    settings: any;

    @Column('bool',{
        default: true
    })
    status: boolean;

    @ManyToMany(() => Role, (role) => role.actions,
    {onDelete: 'NO ACTION', onUpdate: 'NO ACTION'})
    @JoinTable({
        name: 'actions_role',
        joinColumn: {
            name: 'actions_id',
            referencedColumnName: 'id',
            // foreignKeyConstraintName: 'actions_role_actions_id_fkey'
        },
        inverseJoinColumn: {
            name: 'role_id',
            referencedColumnName: 'id',
            // foreignKeyConstraintName: 'actions_role_role_id_fkey'
        },
        synchronize: false
    })
    role: Role;

}

export interface Actions {
    id:       number;
    fullName: string;
    prefix:   string;
    expanded: boolean;
    items:    Item[];
    selected: boolean;
}

export interface Item {
    id:       number;
    fullName: string;
    prefix:   string;
    selected: boolean;
}
