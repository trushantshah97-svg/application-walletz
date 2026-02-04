import { useEffect, useState } from 'react';
import { Layout } from '../components/Layout';
import api from '../services/api';
import { BarChart3, Users, DollarSign, TrendingUp, Globe } from 'lucide-react';
import toast from 'react-hot-toast';

interface AdminStats {
  users: { total: number };
  transactions: { total: number; byStatus: Record<string, number> };
  volume: Array<{
    currency: string;
    totalCredits: number;
    totalDebits: number;
    transactionCount: number;
  }>;
  regions: Array<{
    region: string;
    transactionCount: number;
    totalAmount: number;
  }>;
}

interface AdminTransaction {
  id: string;
  transactionId: string;
  userId: string;
  region: string;
  countryCode: string;
  type: 'credit' | 'debit' | 'refund';
  currency: 'INR' | 'GBP' | 'USD';
  amount: number;
  source: string;
  destination?: string;
  status: string;
  createdAt: string;
}

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [transactions, setTransactions] = useState<AdminTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRegion, setSelectedRegion] = useState<string>('');

  useEffect(() => {
    loadData();
  }, [selectedRegion]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [statsRes, txnRes] = await Promise.all([
        api.get('/api/admin/stats'),
        api.get(`/api/admin/transactions${selectedRegion ? `?region=${selectedRegion}` : ''}`),
      ]);
      setStats(statsRes.data);
      setTransactions(txnRes.data.transactions);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const currencySymbols: Record<string, string> = {
    INR: '₹',
    GBP: '£',
    USD: '$',
  };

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
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-gray-600 mt-1">Overview of all transactions and users</p>
          </div>
          <button
            onClick={loadData}
            className="btn-secondary flex items-center space-x-2"
          >
            <span>Refresh</span>
          </button>
        </div>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Users</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{stats.users.total}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-lg">
                  <Users className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Transactions</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    {stats.transactions.total}
                  </p>
                </div>
                <div className="p-3 bg-green-100 rounded-lg">
                  <BarChart3 className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Completed</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    {stats.transactions.byStatus.completed || 0}
                  </p>
                </div>
                <div className="p-3 bg-purple-100 rounded-lg">
                  <TrendingUp className="h-6 w-6 text-purple-600" />
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Regions</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    {stats.regions.length}
                  </p>
                </div>
                <div className="p-3 bg-orange-100 rounded-lg">
                  <Globe className="h-6 w-6 text-orange-600" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Volume by Currency */}
        {stats && stats.volume.length > 0 && (
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Volume by Currency</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {stats.volume.map((vol) => (
                <div key={vol.currency} className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-gray-900">{vol.currency}</span>
                    <span className="text-sm text-gray-600">
                      {vol.transactionCount} transactions
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Credits:</span>
                      <span className="font-medium text-green-600">
                        {currencySymbols[vol.currency]}
                        {vol.totalCredits.toLocaleString('en-US', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Debits:</span>
                      <span className="font-medium text-red-600">
                        {currencySymbols[vol.currency]}
                        {vol.totalDebits.toLocaleString('en-US', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Region Filter */}
        {stats && stats.regions.length > 0 && (
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">Filter by Region</h2>
              <select
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="input-field w-auto"
              >
                <option value="">All Regions</option>
                {stats.regions.map((r) => (
                  <option key={r.region} value={r.region}>
                    {r.region} ({r.transactionCount} transactions)
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* All Transactions */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">All Transactions</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Transaction ID
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    User ID
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Region
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Type
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Amount
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {transactions.map((txn) => (
                  <tr key={txn.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-mono text-gray-900">
                      {txn.transactionId.substring(0, 20)}...
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {txn.userId.substring(0, 8)}...
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">{txn.region}</td>
                    <td className="px-4 py-3 text-sm">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          txn.type === 'credit'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {txn.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">
                      {currencySymbols[txn.currency]}
                      {txn.amount.toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                      <span className="text-gray-500 ml-1">{txn.currency}</span>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          txn.status === 'completed'
                            ? 'bg-green-100 text-green-800'
                            : txn.status === 'pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {txn.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {new Date(txn.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
};

