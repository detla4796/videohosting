# Веб-сервис видеохостинга

Регистрация и вход, роли, загрузка видео,
лайки и дизлайки, комментарии, ограничения на видео.

Стек: React (Vite), Node.js, Express, SQLite.

## Запуск

Сервер:

    cd server
    npm install
    copy .env.example .env
    node --env-file=.env index.js

В файле .env замените значение JWT_SECRET.

Клиент (в другом окне):

    cd client
    npm install
    npm run dev

Открыть http://localhost:5173

## Администратор

Зарегистрируйтесь на сайте, затем из папки server:

    node make-admin.js логин