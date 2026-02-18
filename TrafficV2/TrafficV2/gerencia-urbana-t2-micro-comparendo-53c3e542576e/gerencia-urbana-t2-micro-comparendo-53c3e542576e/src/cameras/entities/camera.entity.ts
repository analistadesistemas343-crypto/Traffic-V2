import { IsOptionalCustom } from "src/decorators/email-validator-cv.decorator";
import { Column, Entity, Index, PrimaryColumn, PrimaryGeneratedColumn, Unique, CreateDateColumn, ManyToOne, JoinColumn, BeforeInsert, BeforeUpdate } from "typeorm";
import { Secretaria } from '../../secretarias/entities/secretaria.entity';

@Entity({ name: 'cameras', schema: 'params' })
export class Camera {

    @PrimaryGeneratedColumn('increment', {
        type: 'smallint',
        primaryKeyConstraintName: 'camera_unique'
    })
    id: number;

    @Column('varchar', {
        unique: true
    })
    code: string;

    @Column('varchar')
    name: string;

    @Column('varchar')
    @IsOptionalCustom('page',{
        message: "The page address is invalid"
    })
    url: string;

    @Column('bool')
    status: boolean;

    @Column({
        enumName: 'type_status',
        enum: ['Inactivo','Activo','Apagada','Dañada', 'Sin conexion'],
        type: 'enum',
        nullable: true,
    })
    type_status: string;

    @Column('varchar')
    velMax: string;

    @Column('date', {
        nullable: false,
        default: () => "CURRENT_TIMESTAMP"
    })
    creation_date: string;

    @Column('date', {
        nullable: true,
    })
    update_date: string;

    @ManyToOne(() => Secretaria)
    @JoinColumn({
        foreignKeyConstraintName: 'camera_secretaries_id_fkey',
        name: 'secretaries_id',
    })
    secretaries_id: Secretaria;

    @Column('jsonb')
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
