import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";


@Entity({name: "category_actions_frontend"})
export class categoryActionsFront {
    
    @PrimaryGeneratedColumn({
        type: 'smallint',
        primaryKeyConstraintName: 'category_actions_frontend_unique'
    })
    id: number;

    @Column('varchar',{
        nullable: false,
        unique: true,
    })
    name: string;

    @Column('varchar',{
        nullable: true,
        unique: true,
    })
    name_sidebar: string;

    @Column('json', {
        nullable: false
    })
    settings : string;

    @Column('jsonb', {
        nullable: true
    })
    sub_paths : string;

    @Column('varchar', {
        nullable: true
    })
    type_path : string;

    @Column('varchar', {
        nullable: true
    })
    order_front : string;

    @Column('varchar', {
        nullable: true
    })
    icon_type : string;
}