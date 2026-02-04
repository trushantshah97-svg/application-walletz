import { query, transaction } from '../config/database';
import { hashPassword, comparePassword } from '../utils/password';
import { generateToken } from '../utils/jwt';
import { User, Currency } from '../types';
import { v4 as uuidv4 } from 'uuid';

export class UserService {
  async createUser(
    email: string,
    password: string,
    firstName?: string,
    lastName?: string,
    phoneNumber?: string,
    countryCode: string = 'IN',
    region: string = 'Asia'
  ): Promise<{ user: User; token: string }> {
    const passwordHash = await hashPassword(password);
    const userId = uuidv4();

    return await transaction(async (client) => {
      // Create user
      const userResult = await client.query(
        `INSERT INTO users (id, email, password_hash, first_name, last_name, phone_number, country_code, region)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING *`,
        [userId, email, passwordHash, firstName, lastName, phoneNumber, countryCode, region]
      );

      const user = userResult.rows[0] as User;

      // Create default wallets for all supported currencies
      const currencies: Currency[] = ['INR', 'GBP', 'USD'];
      for (const currency of currencies) {
        await client.query(
          `INSERT INTO wallets (user_id, currency, balance)
           VALUES ($1, $2, 0.00)`,
          [userId, currency]
        );
      }

      const token = generateToken({ userId: user.id, email: user.email });

      return { user, token };
    });
  }

  async createAdminUser(
    email: string,
    password: string,
    firstName?: string,
    lastName?: string
  ): Promise<{ user: User; token: string }> {
    const passwordHash = await hashPassword(password);
    const userId = uuidv4();

    return await transaction(async (client) => {
      // Create admin user
      const userResult = await client.query(
        `INSERT INTO users (id, email, password_hash, first_name, last_name, country_code, region, role, is_admin)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         RETURNING *`,
        [userId, email, passwordHash, firstName, lastName, 'US', 'Global', 'admin', true]
      );

      const user = userResult.rows[0] as User;
      const token = generateToken({ userId: user.id, email: user.email });

      return { user, token };
    });
  }

  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    const result = await query(
      'SELECT * FROM users WHERE email = $1 AND is_active = true',
      [email]
    );

    if (result.rows.length === 0) {
      throw new Error('Invalid email or password');
    }

    const user = result.rows[0] as User;
    const isValid = await comparePassword(password, user.password_hash);

    if (!isValid) {
      throw new Error('Invalid email or password');
    }

    const token = generateToken({ userId: user.id, email: user.email });

    return { user, token };
  }

  async getUserById(userId: string): Promise<User | null> {
    const result = await query('SELECT * FROM users WHERE id = $1', [userId]);
    return result.rows.length > 0 ? (result.rows[0] as User) : null;
  }

  async getUserByEmail(email: string): Promise<User | null> {
    const result = await query('SELECT * FROM users WHERE email = $1', [email]);
    return result.rows.length > 0 ? (result.rows[0] as User) : null;
  }

  async updateKYCStatus(
    userId: string,
    status: 'pending' | 'verified' | 'rejected'
  ): Promise<User> {
    const result = await query(
      `UPDATE users 
       SET kyc_status = $1, kyc_verified_at = $2
       WHERE id = $3
       RETURNING *`,
      [status, status === 'verified' ? new Date() : null, userId]
    );
    return result.rows[0] as User;
  }
}

