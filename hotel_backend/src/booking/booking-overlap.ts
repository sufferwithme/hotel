import { Op } from 'sequelize';
import type { WhereAttributeHash } from 'sequelize';
import { ACTIVE_STATUSES } from '../common/enums/booking-status.enum.js';

// Условие пересечения периодов (ключевая функция проекта).
//
// Периоды полуоткрытые: [заезд; выезд). Бронь пересекается с новым периодом, если
//     заезд_брони < выезд_нового   И   выезд_брони > заезд_нового.
// Поэтому заезд в день выезда предыдущего гостя пересечением не считается.
// Отменённые и завершённые брони номер не занимают и в проверке не участвуют.
export function overlapWhere(
  checkIn: string,
  checkOut: string,
): WhereAttributeHash {
  return {
    status: { [Op.in]: ACTIVE_STATUSES },
    check_in: { [Op.lt]: checkOut },
    check_out: { [Op.gt]: checkIn },
  };
}
