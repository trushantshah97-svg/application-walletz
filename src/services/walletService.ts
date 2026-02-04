import { query, transaction } from '../config/database';
import { Wallet, Currency } from '../types';

export class WalletService {
  async getWallet(userId: string, currency: Currency): Promise<Wallet | null> {
    const result = await query(
      'SELECT * FROM wallets WHERE user_id = $1 AND currency = $2',
      [userId, currency]
    );
    return result.rows.length > 0 ? (result.rows[0] as Wallet) : null;
  }

  async getAllWallets(userId: string): Promise<Wallet[]> {
    const result = await query(
      'SELECT * FROM wallets WHERE user_id = $1 ORDER BY currency',
      [userId]
    );
    return result.rows as Wallet[];
  }

  async getBalance(userId: string, currency: Currency): Promise<number> {
    const wallet = await this.getWallet(userId, currency);
    return wallet ? parseFloat(wallet.balance.toString()) : 0;
  }

  async creditWallet(
    userId: string,
    currency: Currency,
    amount: number,
    client?: any
  ): Promise<Wallet> {
    const queryFn = client ? client.query.bind(client) : query;
    const result = await queryFn(
      `UPDATE wallets 
       SET balance = balance + $1, updated_at = CURRENT_TIMESTAMP
       WHERE user_id = $2 AND currency = $3
       RETURNING *`,
      [amount, userId, currency]
    );

    if (result.rows.length === 0) {
      throw new Error(`Wallet not found for user ${userId} and currency ${currency}`);
    }

    return result.rows[0] as Wallet;
  }

  async debitWallet(
    userId: string,
    currency: Currency,
    amount: number,
    client?: any
  ): Promise<Wallet> {
    const queryFn = client ? client.query.bind(client) : query;
    
    // Check sufficient balance
    const wallet = await this.getWallet(userId, currency);
    if (!wallet) {
      throw new Error(`Wallet not found for user ${userId} and currency ${currency}`);
    }

    const availableBalance = parseFloat(wallet.balance.toString()) - parseFloat(wallet.locked_balance.toString());
    if (availableBalance < amount) {
      throw new Error(`Insufficient balance. Available: ${availableBalance}, Required: ${amount}`);
    }

    const result = await queryFn(
      `UPDATE wallets 
       SET balance = balance - $1, updated_at = CURRENT_TIMESTAMP
       WHERE user_id = $2 AND currency = $3
       RETURNING *`,
      [amount, userId, currency]
    );

    return result.rows[0] as Wallet;
  }

  async lockBalance(
    userId: string,
    currency: Currency,
    amount: number,
    client?: any
  ): Promise<Wallet> {
    const queryFn = client ? client.query.bind(client) : query;
    const result = await queryFn(
      `UPDATE wallets 
       SET locked_balance = locked_balance + $1, updated_at = CURRENT_TIMESTAMP
       WHERE user_id = $2 AND currency = $3
       RETURNING *`,
      [amount, userId, currency]
    );
    return result.rows[0] as Wallet;
  }

  async unlockBalance(
    userId: string,
    currency: Currency,
    amount: number,
    client?: any
  ): Promise<Wallet> {
    const queryFn = client ? client.query.bind(client) : query;
    const result = await queryFn(
      `UPDATE wallets 
       SET locked_balance = GREATEST(0, locked_balance - $1), updated_at = CURRENT_TIMESTAMP
       WHERE user_id = $2 AND currency = $3
       RETURNING *`,
      [amount, userId, currency]
    );
    return result.rows[0] as Wallet;
  }
}

