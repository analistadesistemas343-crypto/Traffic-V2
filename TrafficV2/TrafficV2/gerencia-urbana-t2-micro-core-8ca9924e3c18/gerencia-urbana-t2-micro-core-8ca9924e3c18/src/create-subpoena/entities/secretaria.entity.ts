import { Column, Entity, Index, PrimaryColumn, PrimaryGeneratedColumn, Unique, CreateDateColumn } from "typeorm";

@Entity({ name: 'transit_office', schema: 'subpoenas', synchronize: false })
@Unique('unique-name', ['name'])
@Unique('unique-nit', ['nit'])
// @Index(['name', 'nit'], { unique: true })
export class Secretaria {

    @PrimaryGeneratedColumn('increment', {
        type: 'smallint',
        primaryKeyConstraintName: 'transit_office_unique'
    })
    id: number;

    @Column('varchar')
    name: string;

    @Column('varchar')
    address: string;

    @Column('varchar')
    nit: string;

    @Column('varchar')
    email_1: string;

    @Column('varchar')
    phone: string;

    @CreateDateColumn()
    createdAt: Date;

    @Column('date', {
        nullable: false,
        default: () => "CURRENT_TIMESTAMP"
    })
    creation_date: string;

    @Column('date', {
        nullable: true,
    })
    update_date: string;

    @Column('jsonb', {
        nullable: false,
        default: {
            days_attentions: '',
            email_2: '',
            page: '',
            working_hours_am: '',
            working_hours_pm: '',
            comparecer: '',
            city: '',
            files: ''
        }
    })
    settings: {
        days_attentions: string;
        email_2?: string,
        page?: string;
        working_hours_am?: string;
        working_hours_pm?: string;
        comparecer?: string;
        city: string;
        files?: any;
    };
}
