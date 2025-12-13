import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    // Call API
    console.log('Logging in', email);
    navigate('/dashboard');
  };

  const handleOAuth = (provider: string) => {
    // Call API to get OAuth URL
    console.log(`Starting ${provider} OAuth`);
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-100">
      <div className="p-8 bg-white rounded shadow-md w-96">
        <h2 className="mb-6 text-2xl font-bold text-center">Login to Watchdog</h2>
        <form onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Email"
            className="w-full p-2 mb-4 border rounded"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="password"
            placeholder="Password"
            className="w-full p-2 mb-6 border rounded"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button type="submit" className="w-full p-2 text-white bg-blue-600 rounded hover:bg-blue-700">
            Login
          </button>
        </form>
        <div className="mt-4 text-center">
          <p className="mb-2 text-sm text-gray-600">Or continue with</p>
          <div className="flex gap-2 justify-center">
            <button onClick={() => handleOAuth('google')} className="px-4 py-2 text-sm border rounded hover:bg-gray-50">Google</button>
            <button onClick={() => handleOAuth('github')} className="px-4 py-2 text-sm border rounded hover:bg-gray-50">GitHub</button>
          </div>
        </div>
      </div>
    </div>
  );
};
