import { BeforeInsert, BeforeUpdate, Column, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { Role } from './role.entity';
import { Secretaria } from '../../secretarias/entities/secretaria.entity';


@Entity({ name: 'users', synchronize: false, schema: 'users' })
export class User {

    @PrimaryGeneratedColumn("increment",{
        primaryKeyConstraintName: 'users_unique'
    })
    id: number;

    @Column('varchar',{
        nullable: false,
    })
    name: string;

    @Column('varchar', {
        nullable: false,
    })
    last_name: string;

    @Column('bigint', {
        nullable: false,
        unique: true        
    })
    identification_number: number;

    @Column('varchar', {
        nullable: true
    })
    identification_type: string;

    @Column('varchar', {
        nullable: false,
    })
    email: string;

    @Column('varchar', {
        nullable: false,
        default: 'test'
    })
    password_hash: string;

    @Column('varchar', {
        nullable: false,
        default: 'test'
    })
    password_reset_token: string;

    @Column('bool', {
        nullable: false,
        default: false
    })
    status: boolean;

    @Column('date', {
        nullable: false,
        default: new Date()
    })
    certified_until: string;

    // @Column('smallint', {
    //     nullable: false,
    //     default: 2
    // })
    // transit_office_id: number;

    @Column('bool', {
        nullable: true
    })
    is_agent: boolean;

    @ManyToOne(() => Role)
    @JoinColumn({
        foreignKeyConstraintName: 'users_role_id_fkey',
        name: 'role_id'
    })
    role: Role;

    @ManyToOne(() => Secretaria)
    @JoinColumn({
        foreignKeyConstraintName: 'users_secretaries_id_fkey',
        name: 'secretaries_id'
    })
    secretaries: Secretaria;

    @OneToOne(() => User, 
                // user => user.certified_as
            )
    @JoinColumn({
        name: 'certified_as',
        foreignKeyConstraintName: 'users_certified_as_fkey'
    })
    certified_as: number;

    @BeforeInsert()
    checkFieldsBeforeInsert(){
        this.email = this.email.toLowerCase().trim();
    }

    @BeforeUpdate()
    checkFieldsBeforeUpdate(){
        this.checkFieldsBeforeInsert();
    }
}
