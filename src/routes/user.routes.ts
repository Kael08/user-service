import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import {
  authenticateToken,
  requireAdmin,
  requireSelfOrAdmin,
} from '../middleware/auth.middleware';

const router = Router();
const userController = new UserController();

// Регистрация пользователя (публичный endpoint)
router.post('/register', (req, res) => userController.register(req, res));

// Авторизация пользователя (публичный endpoint)
router.post('/login', (req, res) => userController.login(req, res));

// Получение пользователя по ID (требует аутентификации и проверки прав)
router.get(
  '/:id',
  authenticateToken,
  requireSelfOrAdmin,
  (req, res) => userController.getUserById(req, res)
);

// Получение списка всех пользователей (только для админа)
router.get(
  '/',
  authenticateToken,
  requireAdmin,
  (req, res) => userController.getAllUsers(req, res)
);

// Блокировка/разблокировка пользователя (требует аутентификации и проверки прав)
router.patch(
  '/:id/block',
  authenticateToken,
  requireSelfOrAdmin,
  (req, res) => userController.toggleUserStatus(req, res)
);

export default router;
