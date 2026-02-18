import { Column, Entity, Index, PrimaryColumn, PrimaryGeneratedColumn, Unique, CreateDateColumn, ManyToOne, JoinColumn, BeforeInsert, BeforeUpdate } from "typeorm";
import { Secretaria } from '../../secretarias/entities/secretaria.entity';

@Entity({ name: 'range', schema: 'params' })
export class Rango {

    @PrimaryGeneratedColumn('increment', {
        type: 'smallint',
        primaryKeyConstraintName: 'range_unique'
    })
    id: number;

    @Column('varchar')
    initial_range: string;

    @Column('varchar')
    final_range: string;

    @Column('bool', {
        nullable: true
    })
    status: boolean;

    @ManyToOne(() => Secretaria)
    @JoinColumn({
        foreignKeyConstraintName: 'range_secretaries_id_fkey',
        name: 'secretaries_id',
    })
    secretaries_id: Secretaria;

    @Index('creation_date_idx')
    @Column('date', {
        nullable: false,
        default: () => "CURRENT_TIMESTAMP"
    })
    creation_date: string;

    @Column('jsonb')
    ranges: {
        id: string,
        number: string,
        used: boolean,
        excluded: boolean,
        id_comparendo: string,
        created: Date
    };
}
