import { Column, Entity, Index, PrimaryColumn, PrimaryGeneratedColumn, Unique, CreateDateColumn, BeforeInsert, BeforeUpdate, ManyToMany } from "typeorm";
import { Subpoena } from './create-subpoena.entity';

@Entity({ name: 'infractions', schema: 'params', synchronize: false })
export class Infraccion {


    @PrimaryGeneratedColumn('increment', {
        type: 'smallint',
        primaryKeyConstraintName: 'infractions_unique'
    })
    id: number;

    @Column('varchar')
    code: string;

    @Column('varchar')
    description: string;

    @Column('money', {
        nullable: true
    })
    value: string;

    @Column('varchar', {
        select: false
    })
    interval_days: string;

    @Column('bool', {
        default: false,
        select: false
    })
    status: boolean;

    @Column('date', {
        nullable: false,
        default: () => "CURRENT_TIMESTAMP",
        select: false
    })
    creation_date: string;

    @Column('date', {
        select: false,
        nullable: true,
    })
    update_date: string;

    // @ManyToMany(() => Subpoena, (subpone) => subpone.infractions,
    // {onDelete: 'NO ACTION', onUpdate: 'NO ACTION',})
    // subpoena: Subpoena

    @BeforeInsert()
    checkFieldsBeforeInsert(){
        this.code = this.code.toUpperCase().trim();
        this.description = this.description.toUpperCase().trim();
        this.value = this.value.trim().replace(/[&\/\#, +()$~%.'":@^*?<>{}]/g, "")
    }

    @BeforeUpdate()
    checkFieldsBeforeUpdate(){
        this.checkFieldsBeforeInsert();
    }
}
