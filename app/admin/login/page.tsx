'use client';
import { useState } from 'react';
import { login } from '@/app/actions/auth';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { LocaleSwitcher } from '@/components/locale-switcher';
import TranslatedText from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';

export default function LoginPage() {
  const tr = useTranslate();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const result = await login(password);
    setLoading(false);
    
    if (result.success) {
      toast.success(tr('Logged in successfully'));
      router.push('/admin');
    } else {
      toast.error(result.error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-gray-100">
        <div className="flex justify-end mb-2">
          <LocaleSwitcher className="h-8 w-8 rounded-lg border border-gray-200 text-[#004e7c]" />
        </div>
        <h1 className="text-3xl font-bold text-center mb-2 text-gray-800">
          <TranslatedText text="Admin Login" />
        </h1>
        <p className="text-gray-500 text-center mb-8">
          <TranslatedText text="Enter your secure password to continue" />
        </p>
        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label htmlFor="admin-password" className="block text-sm font-semibold text-gray-700 mb-2">
              <TranslatedText text="Password" />
            </label>
            <input 
              id="admin-password"
              name="password"
              type="password" 
              autoComplete="current-password"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-shadow"
              value={password}
              placeholder="••••••••"
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition shadow-md disabled:bg-blue-400"
          >
            <TranslatedText text={loading ? 'Authenticating...' : 'Secure Login'} />
          </button>
        </form>
      </div>
    </div>
  );
}
