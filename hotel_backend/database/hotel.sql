SET FOREIGN_KEY_CHECKS = 0;
-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Хост: 127.0.0.1
-- Время создания: Дек 18 2026 г., 12:33
-- Версия сервера: 10.4.32-MariaDB
-- Версия PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- База данных: `hotel`
--
CREATE DATABASE IF NOT EXISTS `hotel` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `hotel`;

-- Удаление старых таблиц: сначала зависимые, потом главные,
-- чтобы внешние ключи не мешали повторному импорту
DROP TABLE IF EXISTS `booking`;
DROP TABLE IF EXISTS `room`;
DROP TABLE IF EXISTS `guest`;
DROP TABLE IF EXISTS `category`;
DROP TABLE IF EXISTS `user`;

-- --------------------------------------------------------

--
-- Структура таблицы `booking`
--

DROP TABLE IF EXISTS `booking`;
CREATE TABLE `booking` (
  `id` int(10) UNSIGNED NOT NULL,
  `room_id` int(10) UNSIGNED NOT NULL,
  `guest_id` int(10) UNSIGNED NOT NULL,
  `check_in` date NOT NULL,
  `check_out` date NOT NULL,
  `guests_count` tinyint(3) UNSIGNED NOT NULL DEFAULT 1,
  `status` enum('Ожидает','Подтверждено','Отменено','Завершено') NOT NULL DEFAULT 'Ожидает',
  `total_price` decimal(10,2) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ;

--
-- Дамп данных таблицы `booking`
--

INSERT INTO `booking` (`id`, `room_id`, `guest_id`, `check_in`, `check_out`, `guests_count`, `status`, `total_price`, `created_at`) VALUES
(1, 4, 1, '2026-12-20', '2026-12-23', 2, 'Подтверждено', 29997.00, '2026-12-18 19:15:59'),
(2, 10, 2, '2026-12-31', '2027-01-04', 2, 'Ожидает', 159996.00, '2026-12-18 19:15:59'),
(3, 1, 3, '2026-12-18', '2026-12-20', 2, 'Подтверждено', 13998.00, '2026-12-18 19:15:59'),
(4, 7, 4, '2027-01-05', '2027-01-08', 4, 'Ожидает', 44997.00, '2026-12-18 19:15:59'),
(5, 2, 5, '2026-12-10', '2026-12-12', 1, 'Завершено', 13998.00, '2026-12-18 19:15:59'),
(6, 8, 6, '2026-12-22', '2026-12-25', 3, 'Отменено', 44997.00, '2026-12-18 19:15:59');

-- --------------------------------------------------------

--
-- Структура таблицы `category`
--

DROP TABLE IF EXISTS `category`;
CREATE TABLE `category` (
  `id` int(10) UNSIGNED NOT NULL,
  `name` varchar(50) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `capacity` tinyint(3) UNSIGNED NOT NULL COMMENT 'Максимум гостей',
  `price_per_night` decimal(10,2) NOT NULL
) ;

--
-- Дамп данных таблицы `category`
--

INSERT INTO `category` (`id`, `name`, `description`, `capacity`, `price_per_night`) VALUES
(1, 'Стандарт', 'Номер с двуспальной кроватью', 2, 6999.00),
(2, 'Комфорт', 'Просторный номер с шикарными видами', 2, 9999.00),
(3, 'Семейный', 'Подходит для семьи', 6, 14999.00),
(4, 'Люкс', 'Всё включено', 4, 39999.00);

-- --------------------------------------------------------

--
-- Структура таблицы `guest`
--

DROP TABLE IF EXISTS `guest`;
CREATE TABLE `guest` (
  `id` int(10) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED DEFAULT NULL,
  `last_name` varchar(50) NOT NULL,
  `first_name` varchar(50) NOT NULL,
  `middle_name` varchar(50) DEFAULT NULL,
  `phone` varchar(20) NOT NULL,
  `email` varchar(100) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Дамп данных таблицы `guest`
--

INSERT INTO `guest` (`id`, `user_id`, `last_name`, `first_name`, `middle_name`, `phone`, `email`) VALUES
(1, 2, 'Герасимов', 'Алексей', 'Сергеевич', '+79057890403', 'gerasimovale@gmail.com'),
(2, 3, 'Миронова', 'Валерия', 'Андреевна', '+79852200222', 'mirondondon@yandex.ru'),
(3, 4, 'Ферзь', 'Денис', 'Валерьевич', '+79141414141', 'ferzvrukave@ace.com'),
(4, 5, 'Агафонов', 'Роман', 'Викторович', '+79111386767', 'romaagafon@mail.com'),
(5, NULL, 'Масалов', 'Сергей', 'Александрович', '+79665550055', NULL),
(6, NULL, 'Резнова', 'Мирослава', NULL, '+79990983756', 'miroslava@yandex.ru');

-- --------------------------------------------------------

--
-- Структура таблицы `room`
--

DROP TABLE IF EXISTS `room`;
CREATE TABLE `room` (
  `id` int(10) UNSIGNED NOT NULL,
  `number` varchar(10) NOT NULL,
  `floor` tinyint(3) UNSIGNED NOT NULL,
  `category_id` int(10) UNSIGNED NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `url_image` varchar(255) DEFAULT NULL COMMENT 'Путь к загруженному фото',
  `is_active` tinyint(1) NOT NULL DEFAULT 1 COMMENT '0 - номер снят с продажи'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Дамп данных таблицы `room`
--

INSERT INTO `room` (`id`, `number`, `floor`, `category_id`, `description`, `url_image`, `is_active`) VALUES
(1, '101', 1, 1, 'Двуспальная кровать, душевая, панорамные окна', '/uploads/rooms/33c47ea8-1fcd-46da-b240-9533d833d15d.png', 1),
(2, '102', 1, 1, 'Двуспальная кровать, душевая, панорамные окна', '/uploads/rooms/3a06ec15-1d77-46d2-a913-c61523cea7f4.png', 1),
(3, '103', 1, 1, 'Двуспальная кровать, душевая, панорамные окна', '/uploads/rooms/151c13c3-de8c-4ac9-8599-4d7e2d2863f1.png', 1),
(4, '201', 2, 2, 'Прекраснейший вид на горы', '/uploads/rooms/ee6ae6bd-b94f-4815-b3e6-af83171b2c46.png', 1),
(5, '202', 2, 2, 'Прекраснейший вид на горы', '/uploads/rooms/7ccb1c40-5aa2-4e83-af38-544c6e6fa4b0.png', 1),
(6, '203', 2, 2, 'Прекраснейший вид на горы', '/uploads/rooms/5757a52a-a502-44ce-bfe1-eb057335785f.png', 1),
(7, '301', 3, 3, 'Две двуспальные кровати, раздвигающийся диван, кухня', '/uploads/rooms/da992ef1-c54e-425a-a7c0-de1c095702cf.png', 1),
(8, '302', 3, 3, 'двуспальная кровать, двухъярусная кровать, раздвигающийся диван, кухня', '/uploads/rooms/0dee871f-1d2f-423c-babc-ed2c5a4dd72f.png', 1),
(10, '401', 4, 4, 'All inclusive', '/uploads/rooms/af9f0a6a-a8a9-48e6-b922-241a1fb491f6.png', 1);

-- --------------------------------------------------------

--
-- Структура таблицы `user`
--

DROP TABLE IF EXISTS `user`;
CREATE TABLE `user` (
  `id` int(10) UNSIGNED NOT NULL,
  `username` varchar(50) NOT NULL,
  `password` varchar(60) NOT NULL COMMENT 'bcrypt-хеш',
  `role` enum('Гость','Администратор') NOT NULL DEFAULT 'Гость',
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Дамп данных таблицы `user`
--

INSERT INTO `user` (`id`, `username`, `password`, `role`, `created_at`) VALUES
(1, 'admin', '$2b$10$mEaBL8aY.YMlYBgOct50VeSQD/vSlDlroVHvaiZgR3geaejQEX872', 'Администратор', '2026-12-18 18:32:36'),
(2, 'user1', '$2b$10$MPbgoefJG7kRg6et.yFbPuvE7VuBO3ALSzpQHPsGsfC0Zw72bCwxC', 'Гость', '2026-12-18 18:32:36'),
(3, 'user2', '$2b$10$MPbgoefJG7kRg6et.yFbPuvE7VuBO3ALSzpQHPsGsfC0Zw72bCwxC', 'Гость', '2026-12-18 18:32:36'),
(4, 'user3', '$2b$10$MPbgoefJG7kRg6et.yFbPuvE7VuBO3ALSzpQHPsGsfC0Zw72bCwxC', 'Гость', '2026-12-18 18:32:36'),
(5, 'user4', '$2b$10$MPbgoefJG7kRg6et.yFbPuvE7VuBO3ALSzpQHPsGsfC0Zw72bCwxC', 'Гость', '2026-12-18 18:32:36');

--
-- Индексы сохранённых таблиц
--

--
-- Индексы таблицы `booking`
--
ALTER TABLE `booking`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_booking_room_dates` (`room_id`,`check_in`,`check_out`),
  ADD KEY `idx_booking_guest` (`guest_id`);

--
-- Индексы таблицы `category`
--
ALTER TABLE `category`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_category_name` (`name`);

--
-- Индексы таблицы `guest`
--
ALTER TABLE `guest`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_guest_user` (`user_id`);

--
-- Индексы таблицы `room`
--
ALTER TABLE `room`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_room_number` (`number`),
  ADD KEY `idx_room_category` (`category_id`);

--
-- Индексы таблицы `user`
--
ALTER TABLE `user`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_user_username` (`username`);

--
-- AUTO_INCREMENT для сохранённых таблиц
--

--
-- AUTO_INCREMENT для таблицы `booking`
--
ALTER TABLE `booking`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT для таблицы `category`
--
ALTER TABLE `category`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT для таблицы `guest`
--
ALTER TABLE `guest`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT для таблицы `room`
--
ALTER TABLE `room`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT для таблицы `user`
--
ALTER TABLE `user`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- Ограничения внешнего ключа сохраненных таблиц
--

--
-- Ограничения внешнего ключа таблицы `booking`
--
ALTER TABLE `booking`
  ADD CONSTRAINT `fk_booking_guest` FOREIGN KEY (`guest_id`) REFERENCES `guest` (`id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_booking_room` FOREIGN KEY (`room_id`) REFERENCES `room` (`id`) ON UPDATE CASCADE;

--
-- Ограничения внешнего ключа таблицы `guest`
--
ALTER TABLE `guest`
  ADD CONSTRAINT `fk_guest_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Ограничения внешнего ключа таблицы `room`
--
ALTER TABLE `room`
  ADD CONSTRAINT `fk_room_category` FOREIGN KEY (`category_id`) REFERENCES `category` (`id`) ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
SET FOREIGN_KEY_CHECKS = 1;