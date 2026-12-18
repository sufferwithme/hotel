# Гостиница

Курсовая работа по дисциплине «Разработка веб-приложений»: сайт для бронирования номеров в гостинице.

## Как запустить

1. В XAMPP запустить MySQL, в phpMyAdmin импортировать файл `hotel_backend/database/hotel.sql`.
2. В папке `hotel_backend` скопировать `.env.example` в `.env`, затем выполнить:
   ```
   npm install
   npm run start:dev
   ```
3. В папке `hotel_frontend` выполнить:
   ```
   npm install
   npm run dev
   ```
4. Открыть сайт: http://localhost:5173

Вход: администратор `admin` / `admin123`, гость `user1` / `buyer123`.
