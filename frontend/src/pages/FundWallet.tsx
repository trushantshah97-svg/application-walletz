import { useState } from 'react';
import { Layout } from '../components/Layout';
import { fundingAPI } from '../services/api';
import { CreditCard, Building2, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export const FundWallet: React.FC = () => {
  const [formData, setFormData] = useState({
    currency: 'USD' as 'INR' | 'GBP' | 'USD',
    amount: '',
    source: 'credit_card' as 'bank_account' | 'credit_card' | 'debit_card',
    sourceReference: '',
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const amount = parseFloat(formData.amount);
      if (isNaN(amount) || amount <= 0) {
        toast.error('Please enter a valid amount');
        setLoading(false);
        return;
      }

      const response = await fundingAPI.fundWallet({
        currency: formData.currency,
        amount,
        source: formData.source,
        sourceReference: formData.sourceReference || `ref_${Date.now()}`,
      });

      toast.success(`Successfully funded ${formData.currency} ${amount}!`);
      navigate('/dashboard');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Funding failed');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const currencySymbols: Record<string, string> = {
    INR: '₹',
    GBP: '£',
    USD: '$',
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Fund Your Wallet</h1>
          <p className="text-gray-600 mt-1">Add money to your wallet using your preferred payment method</p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="currency" className="block text-sm font-medium text-gray-700 mb-2">
                Currency
              </label>
              <select
                id="currency"
                name="currency"
                value={formData.currency}
                onChange={handleChange}
                className="input-field"
              >
                <option value="USD">USD - US Dollar</option>
                <option value="GBP">GBP - British Pound</option>
                <option value="INR">INR - Indian Rupee</option>
              </select>
            </div>

            <div>
              <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-2">
                Amount
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 font-medium">
                  {currencySymbols[formData.currency]}
                </span>
                <input
                  id="amount"
                  name="amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={formData.amount}
                  onChange={handleChange}
                  className="input-field pl-8"
                  placeholder="0.00"
                />
              </div>
            </div>

            <div>
              <label htmlFor="source" className="block text-sm font-medium text-gray-700 mb-2">
                Payment Method
              </label>
              <div className="grid grid-cols-3 gap-4">
                <label
                  className={`relative flex flex-col items-center p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                    formData.source === 'credit_card'
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="source"
                    value="credit_card"
                    checked={formData.source === 'credit_card'}
                    onChange={handleChange}
                    className="sr-only"
                  />
                  <CreditCard className="h-6 w-6 mb-2 text-gray-600" />
                  <span className="text-sm font-medium text-gray-700">Credit Card</span>
                </label>

                <label
                  className={`relative flex flex-col items-center p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                    formData.source === 'debit_card'
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="source"
                    value="debit_card"
                    checked={formData.source === 'debit_card'}
                    onChange={handleChange}
                    className="sr-only"
                  />
                  <CreditCard className="h-6 w-6 mb-2 text-gray-600" />
                  <span className="text-sm font-medium text-gray-700">Debit Card</span>
                </label>

                <label
                  className={`relative flex flex-col items-center p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                    formData.source === 'bank_account'
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="source"
                    value="bank_account"
                    checked={formData.source === 'bank_account'}
                    onChange={handleChange}
                    className="sr-only"
                  />
                  <Building2 className="h-6 w-6 mb-2 text-gray-600" />
                  <span className="text-sm font-medium text-gray-700">Bank Account</span>
                </label>
              </div>
            </div>

            <div>
              <label htmlFor="sourceReference" className="block text-sm font-medium text-gray-700 mb-2">
                Payment Reference
              </label>
              <input
                id="sourceReference"
                name="sourceReference"
                type="text"
                value={formData.sourceReference}
                onChange={handleChange}
                className="input-field"
                placeholder="Enter payment reference or token"
              />
              <p className="text-xs text-gray-500 mt-1">
                Enter your payment method reference or token
              </p>
            </div>

            <div className="flex space-x-4">
              <button
                type="submit"
                disabled={loading}
                className="btn-primary flex-1 flex items-center justify-center space-x-2"
              >
                <span>{loading ? 'Processing...' : 'Fund Wallet'}</span>
                {!loading && <ArrowRight className="h-4 w-4" />}
              </button>
            </div>
          </form>
        </div>

        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>Note:</strong> This is a demo application. In production, payment processing would
            integrate with actual payment gateways and banking systems.
          </p>
        </div>
      </div>
    </Layout>
  );
};

