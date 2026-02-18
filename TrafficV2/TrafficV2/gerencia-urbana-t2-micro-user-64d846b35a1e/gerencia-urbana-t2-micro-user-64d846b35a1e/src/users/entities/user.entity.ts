import { BeforeInsert, BeforeUpdate, Column, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { Role } from '../../roles/entities/role.entity';
import { Secretaries } from './secretaries.entity';
import { ApiProperty } from "@nestjs/swagger";

@Entity({ name: 'users', synchronize: false })
export class User {
    // IMPORTANT NOTE: si se sincronisa esta tabla tener en cuenta borrar el unique de la tabla cetified_as

    @ApiProperty()
    @PrimaryGeneratedColumn("increment",{
        primaryKeyConstraintName: 'users_unique'
    })
    id: number;

    @ApiProperty()
    @Column('varchar',{
        nullable: false,
    })
    name: string;

    @ApiProperty()
    @Column('varchar', {
        nullable: false,
    })
    last_name: string;

    @ApiProperty()
    @Column('bigint', {
        nullable: true,
        unique: true        
    })
    identification_number: number;

    @ApiProperty()
    @Column('varchar', {
        nullable: true
    })
    identification_type: string;

    @ApiProperty()
    @Column('varchar', {
        nullable: false,
    })
    email: string;

    @ApiProperty()
    @Column('varchar', {
        select: false,
        nullable: false,
        default: 'test'
    })
    password_hash: string;

    @ApiProperty()
    @Column('varchar', {
        select: false,
        nullable: true,
    })
    password_reset_token: string;

    @ApiProperty()
    @Column('bool', {
        nullable: false,
        default: false
    })
    status: boolean;

    @ApiProperty()
    @Column('date', {
        nullable: false,
        default: new Date()
    })
    certified_until: string;

    @Column('varchar', {
        nullable: true,
    })
    agent_plate: string;

    @Column('int', {
        nullable: true,
    })
    who_cerificate: number

    @ApiProperty()
    @Column('bool', {
        nullable: true
    })
    is_agent: boolean;

    @Column('date', {
        nullable: true,
    })
    user_who_certificate_date: Date;

    @ManyToOne(() => Role)
    @JoinColumn({
        foreignKeyConstraintName: 'users_role_id_fkey',
        name: 'role_id'
    })
    role: Role;

    @ManyToOne(() => Secretaries)
    @JoinColumn({
        foreignKeyConstraintName: 'users_secretaries_id_fkey',
        name: 'secretaries_id'
    })
    secretaries: Secretaries;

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
