import { ApiProperty } from "@nestjs/swagger";
import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity({ name: 'logs', schema: 'logs' })
export class Log {

    @ApiProperty()
    @PrimaryGeneratedColumn("increment",{
        primaryKeyConstraintName: 'log_unique'
    })
    id: number;

    @ApiProperty()
    @Column('varchar',{
        nullable: true,
    })
    status

    @Column('jsonb', {
        nullable: false,
    })
    settings: any;

    @Column('varchar', {
        nullable: false,
    })
    message: any;

    @Column('date', {
        nullable: true,
        default: new Date()
    })
    created_at: any;

    @Column('date', {
        nullable: true
    })
    updated_at: any;
}
