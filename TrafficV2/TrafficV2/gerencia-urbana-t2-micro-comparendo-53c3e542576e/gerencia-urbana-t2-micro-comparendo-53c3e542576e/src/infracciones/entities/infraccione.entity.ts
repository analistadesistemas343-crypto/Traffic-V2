import { Column, Entity, Index, PrimaryColumn, PrimaryGeneratedColumn, Unique, CreateDateColumn, BeforeInsert, BeforeUpdate } from "typeorm";

@Entity({ name: 'infractions', schema: 'params' })
export class Infraccion {


    @PrimaryGeneratedColumn('increment', {
        type: 'smallint',
        primaryKeyConstraintName: 'infractions_unique'
    })
    id: number;

    @Index('description-idx')
    @Column('varchar')
    code: string;

    @Column('varchar')
    description: string;

    @Column('money', {
        nullable: true
    })
    value: string;

    @Column('varchar')
    interval_days: string;

    @Column('bool', {
        default: false
    })
    status: boolean;

    @Column('date', {
        nullable: false,
        default: () => "CURRENT_TIMESTAMP"
    })
    creation_date: string;

    @Column('date', {
        nullable: true,
    })
    update_date: string;


    @BeforeInsert()
    checkFieldsBeforeInsert(){
        this.code = this.code.toUpperCase().trim();
        this.description = this.description.toUpperCase().trim();
        this.value = this.value.trim().replace(/[&\/\#, +()$~%.'":@^*?<>{}]/g, "")
    }

    @BeforeUpdate()
    checkFieldsBeforeUpdate(){
        this.code = this.code.toUpperCase().trim();
        this.description = this.description.toUpperCase().trim();
        this.value = this.value.trim().replace(/[&\/\#, +()$~%.'":@^*?<>{}]/g, "")
    }
}
