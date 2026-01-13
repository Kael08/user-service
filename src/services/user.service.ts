import { AppDataSource } from '../config/database';
import { User, UserRole } from '../entities/User';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export class UserService {
  private userRepository = AppDataSource.getRepository(User);

  // Регистрация нового пользователя
  async register(
    fullName: string,
    dateOfBirth: Date,
    email: string,
    password: string,
    role: UserRole = UserRole.USER
  ): Promise<{ user: User; token: string }> {
    // Проверяем, существует ли пользователь с таким email
    const existingUser = await this.userRepository.findOne({
      where: { email },
    });

    if (existingUser) {
      throw new Error('Пользователь с таким email уже существует');
    }

    // Хешируем пароль перед сохранением
    const hashedPassword = await bcrypt.hash(password, 10);

    // Создаем нового пользователя
    const user = this.userRepository.create({
      fullName,
      dateOfBirth,
      email,
      password: hashedPassword,
      role,
      isActive: true,
    });

    await this.userRepository.save(user);

    // Генерируем JWT токен
    const token = this.generateToken(user.id);

    // Убираем пароль из ответа
    delete (user as any).password;

    return { user, token };
  }

  // Авторизация пользователя
  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    const user = await this.userRepository.findOne({
      where: { email },
    });

    if (!user) {
      throw new Error('Неверный email или пароль');
    }

    if (!user.isActive) {
      throw new Error('Пользователь заблокирован');
    }

    // Проверяем пароль
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new Error('Неверный email или пароль');
    }

    // Генерируем JWT токен
    const token = this.generateToken(user.id);

    // Убираем пароль из ответа
    delete (user as any).password;

    return { user, token };
  }

  // Получение пользователя по ID
  async getUserById(id: number): Promise<User | null> {
    const user = await this.userRepository.findOne({
      where: { id },
    });

    if (user) {
      // Убираем пароль из ответа
      delete (user as any).password;
    }

    return user;
  }

  // Получение списка всех пользователей (только для админа)
  async getAllUsers(): Promise<User[]> {
    const users = await this.userRepository.find({
      order: { createdAt: 'DESC' },
    });

    // Убираем пароли из ответа
    users.forEach((user) => {
      delete (user as any).password;
    });

    return users;
  }

  // Блокировка/разблокировка пользователя
  async toggleUserStatus(id: number): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id },
    });

    if (!user) {
      throw new Error('Пользователь не найден');
    }

    user.isActive = !user.isActive;
    await this.userRepository.save(user);

    // Убираем пароль из ответа
    delete (user as any).password;

    return user;
  }

  // Генерация JWT токена
  private generateToken(userId: number): string {
    return jwt.sign(
      { userId },
      process.env.JWT_SECRET || 'secret',
      {
        expiresIn: process.env.JWT_EXPIRES_IN || '24h',
      }
    );
  }
}
