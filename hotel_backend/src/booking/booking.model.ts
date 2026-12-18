import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from 'sequelize-typescript';
import { Room } from '../room/room.model.js';
import { Guest } from '../guests/guest.model.js';
import { BookingStatus } from '../common/enums/booking-status.enum.js';

@Table({
  tableName: 'booking',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
})
export class Booking extends Model {
  @Column({ type: DataType.INTEGER, autoIncrement: true, primaryKey: true })
  declare id: number;

  @ForeignKey(() => Room)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare room_id: number;

  @ForeignKey(() => Guest)
  @Column({ type: DataType.INTEGER, allowNull: false })
  declare guest_id: number;

  // DATEONLY — только дата, без времени. В объекте хранится строкой «ГГГГ-ММ-ДД»
  @Column({ type: DataType.DATEONLY, allowNull: false })
  declare check_in: string;

  @Column({ type: DataType.DATEONLY, allowNull: false })
  declare check_out: string;

  @Column({ type: DataType.INTEGER, allowNull: false, defaultValue: 1 })
  declare guests_count: number;

  @Column({
    type: DataType.ENUM(...Object.values(BookingStatus)),
    allowNull: false,
    defaultValue: BookingStatus.Pending,
  })
  declare status: BookingStatus;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
    get(this: Booking) {
      return Number(this.getDataValue('total_price'));
    },
  })
  declare total_price: number;

  declare created_at: Date;

  @BelongsTo(() => Room, { onDelete: 'RESTRICT', onUpdate: 'CASCADE' })
  declare room: Room | null;

  @BelongsTo(() => Guest, { onDelete: 'RESTRICT', onUpdate: 'CASCADE' })
  declare guest: Guest | null;
}
