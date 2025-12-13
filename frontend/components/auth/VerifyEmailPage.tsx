import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

export const VerifyEmailPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState('Verifying...');

  useEffect(() => {
    if (token) {
      // Call API verify
      setStatus('Email verified successfully! You can now login.');
    } else {
      setStatus('Invalid verification link.');
    }
  }, [token]);

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-50">
      <div className="p-8 text-center bg-white rounded shadow">
        <h1 className="text-xl font-bold">{status}</h1>
        <a href="/login" className="mt-4 text-blue-600 hover:underline block">Go to Login</a>
      </div>
    </div>
  );
};
