import {
  Column,
  DataType,
  DefaultScope,
  HasOne,
  Model,
  Table,
} from 'sequelize-typescript';
import { Role } from '../common/enums/role.enum.js';
import { Guest } from '../guests/guest.model.js';

// Область видимости по умолчанию: поле password не выбирается из БД в обычных запросах.
// Так хеш пароля случайно не попадёт в ответ клиенту
@DefaultScope(() => ({
  attributes: { exclude: ['password'] },
}))
@Table({
  tableName: 'user',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
})
export class User extends Model {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @Column({ type: DataType.STRING(50), allowNull: false, unique: true })
  declare username: string;

  @Column({ type: DataType.STRING(60), allowNull: false })
  declare password: string;

  @Column({
    type: DataType.ENUM(...Object.values(Role)),
    allowNull: false,
    defaultValue: Role.Guest,
  })
  declare role: Role;

  declare created_at: Date;

  // Связь «один к одному»: у учётной записи может быть карточка гостя
  @HasOne(() => Guest, { onDelete: 'SET NULL', onUpdate: 'CASCADE' })
  declare guest: Guest | null;
}
