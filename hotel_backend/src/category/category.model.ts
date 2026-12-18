import { Column, DataType, HasMany, Model, Table } from 'sequelize-typescript';
import { Room } from '../room/room.model.js';

@Table({ tableName: 'category', timestamps: false })
export class Category extends Model {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @Column({ type: DataType.STRING(50), allowNull: false, unique: true })
  declare name: string;

  @Column({ type: DataType.STRING(255) })
  declare description: string | null;

  // Максимальное число гостей в номере этой категории
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare capacity: number;

  // DECIMAL — точный тип для денежных сумм. Драйвер MySQL возвращает его строкой ("3500.00"),
  // поэтому getter преобразует значение в число
  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
    get(this: Category) {
      return Number(this.getDataValue('price_per_night'));
    },
  })
  declare price_per_night: number;

  @HasMany(() => Room, { onDelete: 'RESTRICT', onUpdate: 'CASCADE' })
  declare rooms: Room[];
}
