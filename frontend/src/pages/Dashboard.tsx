import { useEffect, useState } from 'react';
import { Layout } from '../components/Layout';
import { walletAPI } from '../services/api';
import type { Wallet } from '../types';
import { Wallet as WalletIcon, TrendingUp, DollarSign } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const currencySymbols: Record<string, string> = {
  INR: '₹',
  GBP: '£',
  USD: '$',
};

export const Dashboard: React.FC = () => {
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWallets();
  }, []);

  const loadWallets = async () => {
    try {
      const data = await walletAPI.getAllWallets();
      setWallets(data);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to load wallets');
    } finally {
      setLoading(false);
    }
  };

  const totalWallets = wallets.length;
  const activeWallets = wallets.filter((w) => w.availableBalance > 0).length;

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">Overview of your wallets and balances</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Wallets</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {activeWallets} / {totalWallets}
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Currencies</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{totalWallets}</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <WalletIcon className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Wallets Grid */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Your Wallets</h2>
            <Link
              to="/fund"
              className="btn-primary flex items-center space-x-2"
            >
              <span>Fund Wallet</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {wallets.map((wallet) => (
              <div key={wallet.currency} className="card hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Balance</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">
                      {currencySymbols[wallet.currency]}
                      {wallet.availableBalance.toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </p>
                  </div>
                  <div className="px-3 py-2 bg-primary-100 rounded-lg">
                    <span className="text-sm font-semibold text-primary-700">
                      {wallet.currency}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 pt-4 border-t border-gray-200">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Total Balance:</span>
                    <span className="font-medium text-gray-900">
                      {currencySymbols[wallet.currency]}
                      {wallet.balance.toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                  {wallet.lockedBalance > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Locked:</span>
                      <span className="font-medium text-yellow-600">
                        {currencySymbols[wallet.currency]}
                        {wallet.lockedBalance.toLocaleString('en-US', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Link
              to="/fund"
              className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-colors text-center"
            >
              <DollarSign className="h-8 w-8 text-primary-600 mx-auto mb-2" />
              <p className="font-medium text-gray-900">Fund Wallet</p>
              <p className="text-sm text-gray-600 mt-1">Add money to your wallet</p>
            </Link>
            <Link
              to="/transactions"
              className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-colors text-center"
            >
              <WalletIcon className="h-8 w-8 text-primary-600 mx-auto mb-2" />
              <p className="font-medium text-gray-900">View Transactions</p>
              <p className="text-sm text-gray-600 mt-1">Check your transaction history</p>
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  );
};

