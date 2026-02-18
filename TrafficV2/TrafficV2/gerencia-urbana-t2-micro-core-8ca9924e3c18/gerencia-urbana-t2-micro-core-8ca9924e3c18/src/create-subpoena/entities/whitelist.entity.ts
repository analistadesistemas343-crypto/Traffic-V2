import { Column, Entity, Index, PrimaryColumn, PrimaryGeneratedColumn, Unique, CreateDateColumn, BeforeInsert, BeforeUpdate, ManyToOne, JoinColumn } from "typeorm";
import { Secretaria } from '../entities/secretaria.entity';

@Entity({ name: 'whitelist', schema: 'params', synchronize: false })
export class Whitelist {

    @PrimaryGeneratedColumn('increment', {
        type: 'smallint',
        primaryKeyConstraintName: 'whitelist_unique'
    })
    id: number;


    @Column('varchar', {
        nullable: true
    })
    observation: string;

    @Index('plate-idx')
    @Column('varchar', {
        unique: true
    })
    plate: string;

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
        foreignKeyConstraintName: 'whitelist_secretaries_id_fkey',
        name: 'secretaries_id',
    })
    secretaries: Secretaria;

    @BeforeInsert()
    checkFieldsBeforeInsert(){
        this.plate = this.plate.toUpperCase().trim();
        if (this.observation) {
            this.observation = this.observation.trim();
        }
    }

    @BeforeUpdate()
    checkFieldsBeforeUpdate(){
        this.checkFieldsBeforeInsert()
    }
}
