import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export enum UserRole {
  ADMIN = 'admin',
  USER = 'user',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  fullName: string; // ФИО

  @Column({ type: 'date' })
  dateOfBirth: Date; // Дата рождения

  @Column({ type: 'varchar', length: 255, unique: true })
  @Index()
  email: string; // Email - уникальное значение

  @Column({ type: 'varchar', length: 255 })
  password: string; // Пароль (будет храниться в хешированном виде)

  @Column({
    type: 'varchar',
    length: 20,
    default: UserRole.USER,
  })
  role: UserRole; // Роль - либо admin либо user

  @Column({ type: 'boolean', default: true })
  isActive: boolean; // Статус пользователя - активный или нет

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
