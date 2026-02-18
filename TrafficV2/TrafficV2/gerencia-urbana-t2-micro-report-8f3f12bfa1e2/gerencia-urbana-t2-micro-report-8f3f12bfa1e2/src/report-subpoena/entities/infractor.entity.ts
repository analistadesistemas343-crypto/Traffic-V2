import { BeforeInsert, BeforeUpdate, Column, Entity, Index, JoinColumn, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { Subpoena } from './create-subpoena.entity';

@Entity({ name: 'infractor', schema: 'core', synchronize: false })
export class Infractor {

    @PrimaryGeneratedColumn("increment",{
        primaryKeyConstraintName: 'infractor_unique'
    })
    id: number;

    @Index('identification_idx')
    @Column('varchar', {
        nullable: true
    })
    identification: string;

    @Column('varchar', {
        nullable: true
    })
    names: string;

    @Column('varchar', {
        nullable: true
    })
    last_names: string;

    @Column('varchar', {
        nullable: true
    })
    email: string;

    @Column('varchar', {
        nullable: true
    })
    adress: string;

    @Column('varchar', {
        nullable: true
    })
    phone: string;

    @Column('varchar', {
        nullable: true
    })
    city: string

    @Column('jsonb', {
        nullable: true
    })
    settigns: JSON
    
    @OneToOne(() => Subpoena)
    @JoinColumn({
        foreignKeyConstraintName: 'infractor_subpoena_id_fkey',
        name: 'subpoena_id',
    })
    subpoenaInfo: Subpoena;

    @Column('timestamp', {
        nullable: false,
        default: () => "CURRENT_TIMESTAMP"
    })
    creation_date: string;

    @Column('timestamp', {
        nullable: true,
    })
    update_date: string;


    @BeforeInsert()
    checkFieldsBeforeInsert(){
        this.names = this.names.toUpperCase().trim();
        this.last_names = this.last_names.toUpperCase().trim();
        this.email = this.email.toUpperCase().trim();
    }

    @BeforeUpdate()
    checkFieldsBeforeUpdate(){
        this.checkFieldsBeforeInsert();
    }
}
