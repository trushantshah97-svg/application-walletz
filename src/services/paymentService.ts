import { query, transaction } from '../config/database';
import { WalletService } from './walletService';
import { TransactionService } from './transactionService';
import { UserService } from './userService';
import { Currency, PaymentSource } from '../types';
import logger from '../config/logger';

export class PaymentService {
  private walletService: WalletService;
  private transactionService: TransactionService;
  private userService: UserService;

  constructor() {
    this.walletService = new WalletService();
    this.transactionService = new TransactionService();
    this.userService = new UserService();
  }

  async processFunding(
    userId: string,
    currency: Currency,
    amount: number,
    source: PaymentSource,
    sourceReference: string,
    paymentMethodId?: string
  ): Promise<{
    transactionId: string;
    status: string;
    newBalance: number;
  }> {
    // Validate amount
    if (amount <= 0) {
      throw new Error('Amount must be greater than zero');
    }

    const user = await this.userService.getUserById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    return await transaction(async (client) => {
      // Get wallet
      const wallet = await this.walletService.getWallet(userId, currency);
      if (!wallet) {
        throw new Error(`Wallet not found for currency ${currency}`);
      }

      // Create transaction record
      const txn = await this.transactionService.createTransaction(
        userId,
        wallet.id,
        'credit',
        currency,
        amount,
        source,
        sourceReference,
        undefined,
        `Funding from ${source}`,
        { payment_method_id: paymentMethodId },
        'pending'
      );

      try {
        // Credit wallet
        await this.walletService.creditWallet(userId, currency, amount, client);

        // Update transaction status
        await this.transactionService.updateTransactionStatus(
          txn.transaction_id,
          'completed'
        );

        // Create admin ledger entry
        await this.transactionService.createAdminLedgerEntry(
          txn.transaction_id,
          userId,
          user.region,
          user.country_code,
          'credit',
          currency,
          amount,
          source,
          undefined,
          process.env.ADMIN_BANK_ACCOUNT_NUMBER,
          undefined,
          `Funding from ${source} - User ${userId}`,
          { payment_method_id: paymentMethodId },
          'completed'
        );

        // Get updated balance
        const updatedWallet = await this.walletService.getWallet(userId, currency);

        logger.info('Funding processed successfully', {
          transactionId: txn.transaction_id,
          userId,
          amount,
          currency,
        });

        return {
          transactionId: txn.transaction_id,
          status: 'completed',
          newBalance: parseFloat(updatedWallet!.balance.toString()),
        };
      } catch (error) {
        // Mark transaction as failed
        await this.transactionService.updateTransactionStatus(
          txn.transaction_id,
          'failed'
        );
        throw error;
      }
    });
  }

  async processExternalPayment(
    userId: string,
    currency: Currency,
    amount: number,
    externalAppId: string,
    merchantBankAccount: string,
    idempotencyKey?: string
  ): Promise<{
    transactionId: string;
    status: string;
    newBalance: number;
  }> {
    // Validate amount
    if (amount <= 0) {
      throw new Error('Amount must be greater than zero');
    }

    const user = await this.userService.getUserById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    return await transaction(async (client) => {
      // Get wallet
      const wallet = await this.walletService.getWallet(userId, currency);
      if (!wallet) {
        throw new Error(`Wallet not found for currency ${currency}`);
      }

      // Check sufficient balance
      const balance = await this.walletService.getBalance(userId, currency);
      if (balance < amount) {
        throw new Error(`Insufficient balance. Available: ${balance}, Required: ${amount}`);
      }

      // Create transaction record
      const txn = await this.transactionService.createTransaction(
        userId,
        wallet.id,
        'debit',
        currency,
        amount,
        'external_app',
        externalAppId,
        merchantBankAccount,
        `Payment to external application`,
        { idempotency_key: idempotencyKey, external_app_id: externalAppId },
        'pending'
      );

      try {
        // Lock balance
        await this.walletService.lockBalance(userId, currency, amount, client);

        // Debit wallet
        await this.walletService.debitWallet(userId, currency, amount, client);

        // Unlock balance
        await this.walletService.unlockBalance(userId, currency, amount, client);

        // Update transaction status
        await this.transactionService.updateTransactionStatus(
          txn.transaction_id,
          'completed'
        );

        // Create admin ledger entry
        await this.transactionService.createAdminLedgerEntry(
          txn.transaction_id,
          userId,
          user.region,
          user.country_code,
          'debit',
          currency,
          amount,
          'external_app',
          merchantBankAccount,
          process.env.ADMIN_BANK_ACCOUNT_NUMBER,
          merchantBankAccount,
          `External payment - User ${userId} to ${merchantBankAccount}`,
          { external_app_id: externalAppId, idempotency_key: idempotencyKey },
          'completed'
        );

        // Simulate bank transfer (in production, this would call a payment gateway)
        await this.simulateBankTransfer(
          process.env.ADMIN_BANK_ACCOUNT_NUMBER || '',
          merchantBankAccount,
          amount,
          currency
        );

        // Get updated balance
        const updatedWallet = await this.walletService.getWallet(userId, currency);

        logger.info('External payment processed successfully', {
          transactionId: txn.transaction_id,
          userId,
          amount,
          currency,
          merchantBankAccount,
        });

        return {
          transactionId: txn.transaction_id,
          status: 'completed',
          newBalance: parseFloat(updatedWallet!.balance.toString()),
        };
      } catch (error) {
        // Unlock balance if it was locked
        try {
          await this.walletService.unlockBalance(userId, currency, amount, client);
        } catch (unlockError) {
          logger.error('Failed to unlock balance', { error: unlockError });
        }

        // Mark transaction as failed
        await this.transactionService.updateTransactionStatus(
          txn.transaction_id,
          'failed'
        );
        throw error;
      }
    });
  }

  async getWalletBalance(userId: string, currency: Currency): Promise<number> {
    return await this.walletService.getBalance(userId, currency);
  }

  private async simulateBankTransfer(
    fromAccount: string,
    toAccount: string,
    amount: number,
    currency: Currency
  ): Promise<void> {
    // In production, this would integrate with a payment gateway or banking API
    // For now, we'll just log the transfer
    logger.info('Bank transfer simulated', {
      fromAccount,
      toAccount,
      amount,
      currency,
    });

    // Simulate async processing delay
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
}

