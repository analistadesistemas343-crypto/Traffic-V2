
import { BeforeInsert, BeforeUpdate, Column, Entity, Index, JoinColumn, JoinTable, ManyToMany, ManyToOne, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { Camera } from './camera.entity';
import { Infraccion } from './infraccione.entity';
import { User } from '../../auth/entities/user.entity';
import { Rango } from './rango.entity';

@Entity({ name: 'comparendos' })
export class Subpoena {

    @PrimaryGeneratedColumn("increment",{
        primaryKeyConstraintName: 'comparendos_unique'
    })
    id: number;

    @Column('varchar', {
        nullable: true
    })
    @Index('idx_plate_number')
    number_plate: string;

    @Index('idx_state')
    @Column('integer', {
        nullable: true
    })
    state: number;

    @Column('integer', {
        nullable: true
    })
    base_subpoena: number;

    @Column('integer', {
        nullable: true
    })
    cause_rejected: number;

    @ManyToOne(() => Camera, (camera) => camera.secretaries_id )
    @JoinColumn({
        foreignKeyConstraintName: 'comparendos_camara_id_fkey',
        name: 'camera_id',
    })
    camera_id: Camera;

    @ManyToOne(() => Infraccion)
    @JoinColumn({
        foreignKeyConstraintName: 'comparendos_infraction_id_fkey',
        name: 'infraction_id',
    })
    infraction_id: Infraccion;

    @ManyToOne(() => Rango)
    @JoinColumn({
        foreignKeyConstraintName: 'comparendos_rango_id_fkey',
        name: 'rango_db_id',
    })
    rango_id: Rango;

    @ManyToOne(() => User)
    @JoinColumn({
        foreignKeyConstraintName: 'comparendos_user_id_fkey',
        name: 'user_id',
    })
    user_id: User;

    
    @Column('jsonb')
    settings: {
        date?: Date;
        hour: string | number;
        minutes: string | number;
        format: string;
    };

    @Column('timestamptz', {
        nullable: false,
        default: () => "CURRENT_TIMESTAMP"
    })
    @Index('idx_creation_date')
    creation_date: string;

    @Column('date', {
        nullable: true,
    })
    update_date: string;


    @Column('varchar', {
        nullable: true
    })
    @Index('idx_range_id')
    range_id: string;

    @Column('bool', {
        nullable: true,
        default: false
    })
    occupied: boolean

    @Column('jsonb', {
        nullable: true
    })
    moviliza_status: JSON;

    @Column('integer', {
        nullable: true,
        default: 0
    })
    step: number;

    @BeforeInsert()
    checkFieldsBeforeInsert(){
        this.number_plate = this.number_plate.toUpperCase().trim();
    }

    @BeforeUpdate()
    checkFieldsBeforeUpdate(){
        this.checkFieldsBeforeInsert();
    }
}
