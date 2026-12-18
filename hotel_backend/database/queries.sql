-- =====================================================================
-- Проверка пересечения дат бронирования (ключевая функция темы)
-- Периоды полуоткрытые [заезд; выезд): выезд 18-го и заезд 18-го не пересекаются.
-- Пересечение есть, если: новый_заезд < старый_выезд  И  новый_выезд > старый_заезд.
-- В расчёт берутся только активные брони: «Ожидает» и «Подтверждено».
-- =====================================================================

-- 1. Есть ли пересечение для номера 1 на период 2026-12-17 .. 2026-12-19
--    (если вернулись строки - бронировать нельзя)
SELECT b.id, b.check_in, b.check_out, b.status
FROM booking b
WHERE b.room_id = 1
  AND b.status IN ('Ожидает', 'Подтверждено')
  AND b.check_in  < '2026-12-19'   -- новый выезд
  AND b.check_out > '2026-12-17';  -- новый заезд

-- 2. Тот же запрос при изменении брони (саму бронь исключаем)
--    ... AND b.id <> :id

-- 3. Свободные номера на период, с вместимостью не меньше :guests
SELECT r.id, r.number, c.name AS category, c.capacity, c.price_per_night
FROM room r
JOIN category c ON c.id = r.category_id
WHERE r.is_active = 1
  AND c.capacity >= 2
  AND NOT EXISTS (
    SELECT 1 FROM booking b
    WHERE b.room_id = r.id
      AND b.status IN ('Ожидает', 'Подтверждено')
      AND b.check_in  < '2026-12-19'
      AND b.check_out > '2026-12-17'
  )
ORDER BY c.price_per_night, r.number;

-- 4. Стоимость проживания: ночей * цена категории
SELECT DATEDIFF('2026-12-19', '2026-12-17') * c.price_per_night AS total_price
FROM room r JOIN category c ON c.id = r.category_id
WHERE r.id = 1;

-- 5. Список броней с номерами и гостями
SELECT b.id, r.number, c.name AS category,
       CONCAT(g.last_name, ' ', g.first_name) AS guest,
       b.check_in, b.check_out, b.status, b.total_price
FROM booking b
JOIN room r     ON r.id = b.room_id
JOIN category c ON c.id = r.category_id
JOIN guest g    ON g.id = b.guest_id
ORDER BY b.check_in;
