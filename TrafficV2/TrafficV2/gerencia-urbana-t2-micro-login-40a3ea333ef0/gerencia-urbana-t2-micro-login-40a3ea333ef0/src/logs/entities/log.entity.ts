import { ApiProperty } from "@nestjs/swagger";
import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity({ name: 'logs', schema: 'logs', synchronize: false })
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

    @ApiProperty()
    @Column('varchar',{
        nullable: true,
    })
    request_id: any;

    @ApiProperty()
    @Column('varchar',{
        nullable: true,
    })
    path: any;

    @ApiProperty()
    @Column('varchar',{
        nullable: true,
    })
    microservice: any;

    @Column('jsonb', {
        nullable: false,
    })
    settings: any;

    @Column('varchar', {
        nullable: false,
    })
    message: any;
    
    @Column('timestamptz', {
        nullable: false,
        default: () => "NOW()"
    })
    created_at: any;

    @Column('timestamptz', {
        nullable: false,
        default: () => "NOW()"
    })
    updated_at: any;
}
