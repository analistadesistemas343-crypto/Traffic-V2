
import { BeforeInsert, BeforeUpdate, Column, Entity, JoinColumn, JoinTable, ManyToMany, ManyToOne, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { Infraccion } from './infraccione.entity';
import { Camera } from '../../cameras/entities/camera.entity';

@Entity({ name: 'comparendos', synchronize: false })
export class Subpoena {

    @PrimaryGeneratedColumn("increment",{
        primaryKeyConstraintName: 'comparendos_unique'
    })
    id: number;

    @Column('varchar', {
        nullable: true
    })
    number_plate: string;

    @ManyToOne(() => Camera)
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
    
    // @ManyToMany(() => Infraccion, (infraction) => infraction.subpoena,
    // {onDelete: 'NO ACTION', onUpdate: 'NO ACTION'})
    // @JoinTable({
    //     name: 'comparendo_infraction',
    //     joinColumn: {
    //         name: 'infraction_id',
    //         referencedColumnName: 'id',
    //     },
    //     inverseJoinColumn: {
    //         name: 'comparendo_id',
    //         referencedColumnName: 'id',
    //     },
    //     synchronize: true
    // })
    // infractions: Infraccion;

    @Column('date', {
        nullable: false,
        default: () => "CURRENT_TIMESTAMP"
    })
    creation_date: string;

    @Column('date', {
        nullable: true,
    })
    update_date: string;
}
