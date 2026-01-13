# User Service

Сервис для работы с пользователями, реализованный на TypeScript с использованием Express и TypeORM.

## Описание

Этот сервис предоставляет REST API для управления пользователями, включая регистрацию, авторизацию, получение информации о пользователях и управление их статусами. Проект следует лучшим практикам разработки и имеет четкую структуру.

## Функциональность

### Модель пользователя

Пользователь содержит следующие поля:
- **ФИО** (fullName) - полное имя пользователя
- **Дата рождения** (dateOfBirth) - дата рождения в формате YYYY-MM-DD
- **Email** (email) - уникальный email адрес
- **Пароль** (password) - пароль пользователя (хранится в хешированном виде)
- **Роль** (role) - роль пользователя: `admin` или `user`
- **Статус** (isActive) - активен ли пользователь (true/false)

### API Endpoints

#### 1. Регистрация пользователя
```
POST /api/users/register
```

Тело запроса:
```json
{
  "fullName": "Иванов Иван Иванович",
  "dateOfBirth": "1990-01-15",
  "email": "ivan@example.com",
  "password": "securePassword123",
  "role": "user" // опционально, по умолчанию "user"
}
```

Ответ:
```json
{
  "message": "Пользователь успешно зарегистрирован",
  "user": {
    "id": 1,
    "fullName": "Иванов Иван Иванович",
    "dateOfBirth": "1990-01-15",
    "email": "ivan@example.com",
    "role": "user",
    "isActive": true,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### 2. Авторизация пользователя
```
POST /api/users/login
```

Тело запроса:
```json
{
  "email": "ivan@example.com",
  "password": "securePassword123"
}
```

Ответ:
```json
{
  "message": "Успешная авторизация",
  "user": {
    "id": 1,
    "fullName": "Иванов Иван Иванович",
    "email": "ivan@example.com",
    "role": "user",
    "isActive": true
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### 3. Получение пользователя по ID
```
GET /api/users/:id
```

Требует аутентификации. Пользователь может получить только свои данные, администратор - любые.

Заголовки:
```
Authorization: Bearer <token>
```

Ответ:
```json
{
  "user": {
    "id": 1,
    "fullName": "Иванов Иван Иванович",
    "dateOfBirth": "1990-01-15",
    "email": "ivan@example.com",
    "role": "user",
    "isActive": true
  }
}
```

#### 4. Получение списка пользователей
```
GET /api/users
```

Требует аутентификации и прав администратора.

Заголовки:
```
Authorization: Bearer <token>
```

Ответ:
```json
{
  "users": [
    {
      "id": 1,
      "fullName": "Иванов Иван Иванович",
      "email": "ivan@example.com",
      "role": "user",
      "isActive": true
    }
  ],
  "count": 1
}
```

#### 5. Блокировка/разблокировка пользователя
```
PATCH /api/users/:id/block
```

Требует аутентификации. Пользователь может заблокировать только себя, администратор - любого пользователя.

Заголовки:
```
Authorization: Bearer <token>
```

Ответ:
```json
{
  "message": "Пользователь заблокирован",
  "user": {
    "id": 1,
    "fullName": "Иванов Иван Иванович",
    "email": "ivan@example.com",
    "role": "user",
    "isActive": false
  }
}
```

## Установка и запуск

### Требования

- Node.js (версия 16 или выше)
- npm или yarn
- PostgreSQL (версия 15 или выше)

### Установка зависимостей

```bash
npm install
```

### Настройка базы данных PostgreSQL

Убедитесь, что PostgreSQL установлен и запущен. Создайте базу данных:

```bash
# Подключитесь к PostgreSQL
psql -U postgres

# Создайте базу данных
CREATE DATABASE user_service;

# Выйдите из psql
\q
```

### Настройка окружения

Создайте файл `.env` в корне проекта (можно скопировать из `env.example`):

```env
PORT=3000
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=24h

# PostgreSQL настройки
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=user_service

NODE_ENV=development
```

**Важно:** 
- В продакшене обязательно измените `JWT_SECRET` на безопасный случайный ключ!
- Укажите правильные учетные данные для подключения к PostgreSQL

### Запуск в режиме разработки

```bash
npm run dev
```

Сервер запустится на порту, указанном в `.env` (по умолчанию 3000).

### Сборка проекта

```bash
npm run build
```

### Запуск в продакшене

```bash
npm start
```

## Структура проекта

```
user-service/
├── src/
│   ├── config/          # Конфигурационные файлы
│   │   └── database.ts  # Настройка подключения к БД
│   ├── controllers/     # Контроллеры (обработка HTTP запросов)
│   │   └── user.controller.ts
│   ├── entities/        # Модели данных (TypeORM entities)
│   │   └── User.ts
│   ├── middleware/      # Middleware (аутентификация, авторизация)
│   │   └── auth.middleware.ts
│   ├── routes/          # Маршруты API
│   │   └── user.routes.ts
│   ├── services/        # Бизнес-логика
│   │   └── user.service.ts
│   ├── types/           # TypeScript типы
│   │   └── express.d.ts
│   ├── migrations/      # Миграции базы данных
│   │   └── CreateUsersTable.ts
│   └── index.ts         # Точка входа приложения
├── .env.example         # Пример файла с переменными окружения
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

## Технологии

- **TypeScript** - типизированный JavaScript
- **Express** - веб-фреймворк для Node.js
- **TypeORM** - ORM для работы с базой данных
- **PostgreSQL** - реляционная база данных
- **bcryptjs** - хеширование паролей
- **jsonwebtoken** - JWT токены для аутентификации

## Безопасность

- Пароли хранятся в хешированном виде (bcrypt)
- JWT токены для аутентификации
- Проверка прав доступа на уровне middleware
- Валидация входных данных
- Пароли не возвращаются в API ответах

## Примеры использования

### Регистрация пользователя

```bash
curl -X POST http://localhost:3000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Петров Петр Петрович",
    "dateOfBirth": "1985-05-20",
    "email": "petr@example.com",
    "password": "mypassword123"
  }'
```

### Авторизация

```bash
curl -X POST http://localhost:3000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "petr@example.com",
    "password": "mypassword123"
  }'
```

### Получение информации о пользователе

```bash
curl -X GET http://localhost:3000/api/users/1 \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Получение списка пользователей (только для админа)

```bash
curl -X GET http://localhost:3000/api/users \
  -H "Authorization: Bearer ADMIN_TOKEN_HERE"
```

### Блокировка пользователя

```bash
curl -X PATCH http://localhost:3000/api/users/1/block \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Лицензия

ISC
