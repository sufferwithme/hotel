# Гостиница — серверная часть (NestJS + MySQL)

REST API системы бронирования номеров. Курсовой проект по дисциплине «Разработка веб-приложений»

**Стек:** NestJS, TypeScript, Sequelize (sequelize-typescript), MySQL, JWT, class-validator, Swagger

## Запуск

1. Запустить MySQL (XAMPP → Start у Apache и MySQL).
2. В phpMyAdmin импортировать `database/hotel.sql` (создаёт базу `hotel`, 5 таблиц и тестовые данные).
3. Скопировать `.env.example` в `.env` и при необходимости поправить параметры подключения и `JWT_SECRET`.
4. Установить зависимости и запустить:

```bash
npm install
npm run start:dev
```

Сервер: http://localhost:3000/api  
Swagger: http://localhost:3000/api/docs

## Тестовые пользователи

| Логин | Пароль | Роль |
|---|---|---|
| admin | admin123 | Администратор |
| user1, user2, user3, user4 | buyer123 | Гость |

## Основные маршруты

| Метод | Путь | Доступ |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | все |
| GET | /api/auth/profile | вошедший пользователь |
| GET | /api/categories, /api/categories/:id | все |
| POST, PATCH, DELETE | /api/categories | администратор |
| GET | /api/rooms (поиск, фильтры, даты, сортировка, пагинация) | все |
| GET | /api/rooms/:id, /api/rooms/:id/busy | все |
| POST, PATCH, DELETE | /api/rooms | администратор |
| POST | /api/upload/image (jpg, png, webp, до 2 МБ) | администратор |
| POST | /api/bookings (проверка пересечения дат) | гость, администратор |
| GET | /api/bookings/my, PATCH /api/bookings/:id/cancel | гость |
| GET | /api/bookings, PATCH /api/bookings/:id/status | администратор |
| GET, POST | /api/guests | администратор |

## Проверка пересечения дат

Периоды считаются полуоткрытыми: `[заезд; выезд)`. Новая бронь пересекается с существующей, если
`существующий.заезд < новый.выезд И существующий.выезд > новый.заезд`. Учитываются только брони
со статусами «Ожидает» и «Подтверждено». День выезда свободен для нового заезда.
Проверка выполняется в транзакции с блокировкой строки номера, чтобы две одновременные брони не прошли обе
При пересечении сервер отвечает `409 Conflict`.

## Postman

Файл `postman/Hotel.postman_collection.json`: импортировать в Postman и запустить через Collection Runner
целиком, сверху вниз (запросы зависят друг от друга). Перед запуском должен быть запущен сервер и импортирована база

## Проверки кода

```bash
npm run build
npm run lint
```
