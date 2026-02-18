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

    @Column('varchar', {
        select: false
    })
    address: string;

    @Column('varchar', {
        select: false
    })
    nit: string;

    @Column('varchar', {
        select: false
    })
    email_1: string;

    @Column('varchar', {
        select: false
    })
    phone: string;

    @CreateDateColumn({
        select: false
    })
    createdAt: Date;

    @Column('date', {
        nullable: false,
        default: () => "CURRENT_TIMESTAMP",
        select: false
    })
    creation_date: string;

    @Column('date', {
        nullable: true,
        select: false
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
