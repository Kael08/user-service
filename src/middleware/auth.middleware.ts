import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AppDataSource } from '../config/database';
import { User } from '../entities/User';

// Middleware для проверки JWT токена
export const authenticateToken = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      res.status(401).json({ error: 'Токен не предоставлен' });
      return;
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret') as {
      userId: number;
    };

    const userRepository = AppDataSource.getRepository(User);
    const user = await userRepository.findOne({
      where: { id: decoded.userId },
    });

    if (!user) {
      res.status(401).json({ error: 'Пользователь не найден' });
      return;
    }

    if (!user.isActive) {
      res.status(403).json({ error: 'Пользователь заблокирован' });
      return;
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(403).json({ error: 'Недействительный токен' });
  }
};

// Middleware для проверки прав администратора
export const requireAdmin = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!req.user || req.user.role !== 'admin') {
    res.status(403).json({ error: 'Требуются права администратора' });
    return;
  }
  next();
};

// Middleware для проверки, что пользователь может получить доступ только к своим данным
// или является администратором
export const requireSelfOrAdmin = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const requestedUserId = parseInt(req.params.id);
  const currentUser = req.user;

  if (!currentUser) {
    res.status(401).json({ error: 'Не авторизован' });
    return;
  }

  // Админ может получить доступ к любому пользователю
  if (currentUser.role === 'admin') {
    next();
    return;
  }

  // Обычный пользователь может получить доступ только к себе
  if (currentUser.id !== requestedUserId) {
    res.status(403).json({ error: 'Нет доступа к этому ресурсу' });
    return;
  }

  next();
};
