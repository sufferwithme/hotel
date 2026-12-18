import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  HasMany,
  Model,
  Table,
} from 'sequelize-typescript';
import { Category } from '../category/category.model.js';
import { Booking } from '../booking/booking.model.js';

@Table({ tableName: 'room', timestamps: false })
export class Room extends Model {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @Column({ type: DataType.STRING(10), allowNull: false, unique: true })
  declare number: string;

  @Column({ type: DataType.INTEGER, allowNull: false })
  declare floor: number;

  // Внешний ключ на таблицу category
  @ForeignKey(() => Category)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare category_id: number;

  @Column({ type: DataType.STRING(255) })
  declare description: string | null;

  // Адрес загруженной фотографии, например /uploads/rooms/<имя файла>.jpg
  @Column({ type: DataType.STRING(255) })
  declare url_image: string | null;

  // false — номер снят с продажи, бронировать его нельзя
  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: true })
  declare is_active: boolean;

  // Связь со стороны «многие»: номер принадлежит категории.
  // Свойство category будет заполнено, если в запросе указать include
  @BelongsTo(() => Category, { onDelete: 'RESTRICT', onUpdate: 'CASCADE' })
  declare category: Category | null;

  // Связь со стороны «один»: на номер может быть много броней
  @HasMany(() => Booking, { onDelete: 'RESTRICT', onUpdate: 'CASCADE' })
  declare bookings: Booking[];
}
