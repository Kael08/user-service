import { Request, Response } from 'express';
import { UserService } from '../services/user.service';
import { UserRole } from '../entities/User';

const userService = new UserService();

export class UserController {
  // Регистрация пользователя
  async register(req: Request, res: Response): Promise<void> {
    try {
      const { fullName, dateOfBirth, email, password, role } = req.body;

      // Валидация обязательных полей
      if (!fullName || !dateOfBirth || !email || !password) {
        res.status(400).json({
          error: 'Все поля обязательны для заполнения',
        });
        return;
      }

      // Проверяем формат email (простая проверка)
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        res.status(400).json({
          error: 'Некорректный формат email',
        });
        return;
      }

      // Проверяем, что роль валидна (если указана)
      const userRole = role && (role === 'admin' || role === 'user') ? role : UserRole.USER;

      // Парсим дату рождения
      const birthDate = new Date(dateOfBirth);
      if (isNaN(birthDate.getTime())) {
        res.status(400).json({
          error: 'Некорректная дата рождения',
        });
        return;
      }

      const result = await userService.register(
        fullName,
        birthDate,
        email,
        password,
        userRole
      );

      res.status(201).json({
        message: 'Пользователь успешно зарегистрирован',
        user: result.user,
        token: result.token,
      });
    } catch (error: any) {
      res.status(400).json({
        error: error.message || 'Ошибка при регистрации',
      });
    }
  }

  // Авторизация пользователя
  async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        res.status(400).json({
          error: 'Email и пароль обязательны',
        });
        return;
      }

      const result = await userService.login(email, password);

      res.status(200).json({
        message: 'Успешная авторизация',
        user: result.user,
        token: result.token,
      });
    } catch (error: any) {
      res.status(401).json({
        error: error.message || 'Ошибка при авторизации',
      });
    }
  }

  // Получение пользователя по ID
  async getUserById(req: Request, res: Response): Promise<void> {
    try {
      const userId = parseInt(req.params.id);

      if (isNaN(userId)) {
        res.status(400).json({
          error: 'Некорректный ID пользователя',
        });
        return;
      }

      const user = await userService.getUserById(userId);

      if (!user) {
        res.status(404).json({
          error: 'Пользователь не найден',
        });
        return;
      }

      res.status(200).json({
        user,
      });
    } catch (error: any) {
      res.status(500).json({
        error: error.message || 'Ошибка при получении пользователя',
      });
    }
  }

  // Получение списка всех пользователей (только для админа)
  async getAllUsers(req: Request, res: Response): Promise<void> {
    try {
      const users = await userService.getAllUsers();

      res.status(200).json({
        users,
        count: users.length,
      });
    } catch (error: any) {
      res.status(500).json({
        error: error.message || 'Ошибка при получении списка пользователей',
      });
    }
  }

  // Блокировка/разблокировка пользователя
  async toggleUserStatus(req: Request, res: Response): Promise<void> {
    try {
      const userId = parseInt(req.params.id);

      if (isNaN(userId)) {
        res.status(400).json({
          error: 'Некорректный ID пользователя',
        });
        return;
      }

      const user = await userService.toggleUserStatus(userId);

      res.status(200).json({
        message: `Пользователь ${user.isActive ? 'разблокирован' : 'заблокирован'}`,
        user,
      });
    } catch (error: any) {
      res.status(400).json({
        error: error.message || 'Ошибка при изменении статуса пользователя',
      });
    }
  }
}
