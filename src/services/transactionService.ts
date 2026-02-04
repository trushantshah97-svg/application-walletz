import { query, transaction } from '../config/database';
import {
  Transaction,
  AdminLedgerEntry,
  TransactionType,
  TransactionStatus,
  PaymentSource,
  Currency,
} from '../types';
import { v4 as uuidv4 } from 'uuid';
import logger from '../config/logger';

export class TransactionService {
  generateTransactionId(): string {
    return `TXN-${Date.now()}-${uuidv4().substring(0, 8).toUpperCase()}`;
  }

  async createTransaction(
    userId: string,
    walletId: string,
    type: TransactionType,
    currency: Currency,
    amount: number,
    source: PaymentSource,
    sourceReference?: string,
    destinationReference?: string,
    description?: string,
    metadata?: Record<string, any>,
    status: TransactionStatus = 'pending'
  ): Promise<Transaction> {
    const transactionId = this.generateTransactionId();
    const result = await query(
      `INSERT INTO transactions (
        transaction_id, user_id, wallet_id, type, currency, amount,
        source, source_reference, destination_reference, status,
        description, metadata
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *`,
      [
        transactionId,
        userId,
        walletId,
        type,
        currency,
        amount,
        source,
        sourceReference,
        destinationReference,
        status,
        description,
        metadata ? JSON.stringify(metadata) : null,
      ]
    );

    return result.rows[0] as Transaction;
  }

  async updateTransactionStatus(
    transactionId: string,
    status: TransactionStatus,
    completedAt?: Date
  ): Promise<Transaction> {
    const result = await query(
      `UPDATE transactions 
       SET status = $1, completed_at = $2, updated_at = CURRENT_TIMESTAMP
       WHERE transaction_id = $3
       RETURNING *`,
      [status, completedAt || new Date(), transactionId]
    );

    if (result.rows.length === 0) {
      throw new Error(`Transaction ${transactionId} not found`);
    }

    return result.rows[0] as Transaction;
  }

  async getTransaction(transactionId: string): Promise<Transaction | null> {
    const result = await query(
      'SELECT * FROM transactions WHERE transaction_id = $1',
      [transactionId]
    );
    return result.rows.length > 0 ? (result.rows[0] as Transaction) : null;
  }

  async getUserTransactions(
    userId: string,
    limit: number = 50,
    offset: number = 0
  ): Promise<Transaction[]> {
    const result = await query(
      `SELECT * FROM transactions 
       WHERE user_id = $1 
       ORDER BY created_at DESC 
       LIMIT $2 OFFSET $3`,
      [userId, limit, offset]
    );
    return result.rows as Transaction[];
  }

  async createAdminLedgerEntry(
    transactionId: string,
    userId: string,
    region: string,
    countryCode: string,
    type: TransactionType,
    currency: Currency,
    amount: number,
    source: PaymentSource,
    destination?: string,
    adminBankAccount?: string,
    externalBankAccount?: string,
    description?: string,
    metadata?: Record<string, any>,
    status: TransactionStatus = 'pending'
  ): Promise<AdminLedgerEntry> {
    const result = await query(
      `INSERT INTO admin_ledger (
        transaction_id, user_id, region, country_code, type, currency, amount,
        source, destination, status, admin_bank_account, external_bank_account,
        description, metadata
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
      RETURNING *`,
      [
        transactionId,
        userId,
        region,
        countryCode,
        type,
        currency,
        amount,
        source,
        destination,
        status,
        adminBankAccount,
        externalBankAccount,
        description,
        metadata ? JSON.stringify(metadata) : null,
      ]
    );

    return result.rows[0] as AdminLedgerEntry;
  }

  async updateAdminLedgerStatus(
    transactionId: string,
    status: TransactionStatus,
    completedAt?: Date
  ): Promise<AdminLedgerEntry> {
    const result = await query(
      `UPDATE admin_ledger 
       SET status = $1, completed_at = $2, updated_at = CURRENT_TIMESTAMP
       WHERE transaction_id = $3
       RETURNING *`,
      [status, completedAt || new Date(), transactionId]
    );

    if (result.rows.length === 0) {
      throw new Error(`Admin ledger entry ${transactionId} not found`);
    }

    return result.rows[0] as AdminLedgerEntry;
  }

  async getAdminLedgerByRegion(
    region: string,
    limit: number = 100,
    offset: number = 0
  ): Promise<AdminLedgerEntry[]> {
    const result = await query(
      `SELECT * FROM admin_ledger 
       WHERE region = $1 
       ORDER BY created_at DESC 
       LIMIT $2 OFFSET $3`,
      [region, limit, offset]
    );
    return result.rows as AdminLedgerEntry[];
  }

  async getAdminLedgerByUser(
    userId: string,
    limit: number = 100,
    offset: number = 0
  ): Promise<AdminLedgerEntry[]> {
    const result = await query(
      `SELECT * FROM admin_ledger 
       WHERE user_id = $1 
       ORDER BY created_at DESC 
       LIMIT $2 OFFSET $3`,
      [userId, limit, offset]
    );
    return result.rows as AdminLedgerEntry[];
  }
}

