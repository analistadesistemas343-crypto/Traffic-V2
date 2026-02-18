import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Type } from 'class-transformer';
import { User } from './user.entity';


@Entity({ name: 'user_files' })
export class UserFiles {

    @PrimaryGeneratedColumn("increment",{
        primaryKeyConstraintName: 'user_files_unique'
    })
    id: string;


    @Column('varchar', {
        nullable: false,
    })
    path: string;

    @Column('varchar', {
        nullable: false,
    })
    filetype: string;

    @Column('varchar', {
        nullable: false,
    })
    original_file_name: string;

    @Column({
        enumName: 'user_file_type',
        enum: ['sign','act','certificate'],
        type: 'enum',
        nullable: true,
    })
    type: string;

    @ManyToOne(() => User, { nullable: false })
    @JoinColumn({
        foreignKeyConstraintName: 'user_files_user_id_fkey',
        name: 'user_id'
    })
    user: User;


}