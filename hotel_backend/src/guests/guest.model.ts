import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  HasMany,
  Model,
  Table,
} from 'sequelize-typescript';
import { User } from '../users/user.model.js';
import { Booking } from '../booking/booking.model.js';

@Table({ tableName: 'guest', timestamps: false })
export class Guest extends Model {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  // Внешний ключ на user. Может быть пустым: гостя без учётной записи оформляет администратор
  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: true, unique: true })
  declare user_id: number | null;

  @Column({ type: DataType.STRING(50), allowNull: false })
  declare last_name: string;

  @Column({ type: DataType.STRING(50), allowNull: false })
  declare first_name: string;

  @Column({ type: DataType.STRING(50) })
  declare middle_name: string | null;

  @Column({ type: DataType.STRING(20), allowNull: false })
  declare phone: string;

  @Column({ type: DataType.STRING(100) })
  declare email: string | null;

  @BelongsTo(() => User, { onDelete: 'SET NULL', onUpdate: 'CASCADE' })
  declare user: User | null;

  @HasMany(() => Booking, { onDelete: 'RESTRICT', onUpdate: 'CASCADE' })
  declare bookings: Booking[];
}
