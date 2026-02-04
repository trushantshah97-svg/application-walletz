import { Router, Request, Response } from 'express';
import { UserService } from '../services/userService';
import { validate, validateRegister, validateLogin } from '../middleware/validation';
import logger from '../config/logger';

const router = Router();
const userService = new UserService();

router.post('/register', validateRegister, validate, async (req: Request, res: Response) => {
  try {
    const { email, password, firstName, lastName, phoneNumber, countryCode, region } = req.body;

    // Check if user already exists
    const existingUser = await userService.getUserByEmail(email);
    if (existingUser) {
      return res.status(409).json({ error: 'User already exists' });
    }

    const result = await userService.createUser(
      email,
      password,
      firstName,
      lastName,
      phoneNumber,
      countryCode || 'IN',
      region || 'Asia'
    );

    res.status(201).json({
      message: 'User created successfully',
      user: {
        id: result.user.id,
        email: result.user.email,
        firstName: result.user.first_name,
        lastName: result.user.last_name,
        region: result.user.region,
        countryCode: result.user.country_code,
      },
      token: result.token,
    });
  } catch (error: any) {
    logger.error('Registration error', { error });
    res.status(500).json({ error: error.message || 'Registration failed' });
  }
});

router.post('/login', validateLogin, validate, async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const result = await userService.login(email, password);

    res.json({
      message: 'Login successful',
      user: {
        id: result.user.id,
        email: result.user.email,
        firstName: result.user.first_name,
        lastName: result.user.last_name,
        region: result.user.region,
        countryCode: result.user.country_code,
        role: result.user.role || 'user',
        isAdmin: result.user.is_admin || false,
      },
      token: result.token,
    });
  } catch (error: any) {
    logger.error('Login error', { error });
    res.status(401).json({ error: error.message || 'Login failed' });
  }
});

export default router;

