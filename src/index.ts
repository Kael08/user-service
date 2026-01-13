import express from 'express';
import * as dotenv from 'dotenv';
import { AppDataSource } from './config/database';
import userRoutes from './routes/user.routes';

// Загружаем переменные окружения
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware для парсинга JSON
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Инициализация базы данных
AppDataSource.initialize()
  .then(() => {
    console.log('База данных успешно подключена');

    // Подключаем роуты
    app.use('/api/users', userRoutes);

    // Базовый роут для проверки работы сервера
    app.get('/', (req, res) => {
      res.json({
        message: 'User Service API',
        version: '1.0.0',
      });
    });

    // Обработка ошибок для несуществующих роутов
    app.use((req, res) => {
      res.status(404).json({
        error: 'Маршрут не найден',
      });
    });

    // Запускаем сервер
    app.listen(PORT, () => {
      console.log(`Сервер запущен на порту ${PORT}`);
      console.log(`API доступен по адресу http://localhost:${PORT}/api/users`);
    });
  })
  .catch((error) => {
    console.error('Ошибка при подключении к базе данных:', error);
    process.exit(1);
  });
