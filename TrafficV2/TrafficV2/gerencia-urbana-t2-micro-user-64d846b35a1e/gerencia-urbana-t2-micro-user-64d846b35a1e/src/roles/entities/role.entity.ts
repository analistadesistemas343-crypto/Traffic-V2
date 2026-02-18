import { Column, Entity, PrimaryGeneratedColumn, EntitySchema, ManyToMany, OneToMany, ManyToOne } from "typeorm";
import { Actions } from '../../actions/entities/action.entity';


@Entity({ name: 'role' })
export class Role {


    @PrimaryGeneratedColumn('increment', {
        type: 'smallint',
        primaryKeyConstraintName: 'role_unique'
    })
    id: number;

    @Column('text',{
        nullable: false,
        unique: true
    })
    name: string;

    @Column('bool',{
        default: false,
        nullable: true
    })
    status: boolean;

    @ManyToMany(() => Actions, (action) => action.role,
    {onDelete: 'NO ACTION', onUpdate: 'NO ACTION',})
    actions: Actions

}
