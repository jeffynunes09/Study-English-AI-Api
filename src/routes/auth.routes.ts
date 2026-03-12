import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { AuthService } from '../services/auth.service';
import { UserRepository } from '../repositories/user.repository';

const router = Router();
const controller = new AuthController(new AuthService(new UserRepository()));

router.post('/register', controller.register);
router.post('/login', controller.login);

export default router;
