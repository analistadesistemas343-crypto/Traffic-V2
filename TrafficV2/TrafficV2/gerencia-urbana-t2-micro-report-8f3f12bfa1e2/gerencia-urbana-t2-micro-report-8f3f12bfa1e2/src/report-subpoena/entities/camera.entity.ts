import { IsOptionalCustom } from "src/decorators/email-validator-cv.decorator";
import { Column, Entity, Index, PrimaryColumn, PrimaryGeneratedColumn, Unique, CreateDateColumn, ManyToOne, JoinColumn, BeforeInsert, BeforeUpdate } from "typeorm";
import { Secretaria } from './secretaria.entity';

@Entity({ name: 'cameras', schema: 'params', synchronize: false })
export class Camera {

    @PrimaryGeneratedColumn('increment', {
        type: 'smallint',
        primaryKeyConstraintName: 'camera_unique',
    })
    id: number;

    @Column('varchar', {
        unique: true
    })
    code: string;

    @Column('varchar')
    name: string;

    @Column('varchar', {
        select: false
    })
    @IsOptionalCustom('page',{
        message: "The page address is invalid",
    })
    url: string;

    @Column('bool', {
        select: false
    })
    status: boolean;

    @Column({
        enumName: 'type_status',
        enum: ['Inactivo','Activo','Apagada','Dañada', 'Sin conexion'],
        type: 'enum',
        nullable: true,
        select: false
    })
    type_status: string;

    @Column('varchar', {
        select: false
    })
    velMax: string;

    @Column('date', {
        nullable: false,
        select: false,
        default: () => "CURRENT_TIMESTAMP"
    })
    creation_date: string;

    @Column('date', {
        nullable: true,
        select: false
    })
    update_date: string;

    @ManyToOne(() => Secretaria)
    @JoinColumn({
        foreignKeyConstraintName: 'camera_secretaries_id_fkey',
        name: 'secretaries_id',
    })
    secretaries_id: Secretaria;

    @Column('jsonb', {
        select: false
    })
    settings: {
        latitud?: string;
        longitud?: string;
        address: string;
        localidad: string;
        pri_via: string,
        pri_tipo_via: string,
        sec_via: string,
        sec_tipo_via: string,
    };


    @BeforeInsert()
    checkFieldsBeforeInsert(){
        this.code = this.code.toUpperCase().trim();
        this.name = this.name.toUpperCase().trim();
    }

    @BeforeUpdate()
    checkFieldsBeforeUpdate(){
        this.checkFieldsBeforeInsert()
    }
}
