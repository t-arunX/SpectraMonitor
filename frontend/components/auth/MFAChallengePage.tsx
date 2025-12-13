import React, { useState } from 'react';

export const MFAChallengePage = () => {
  const [code, setCode] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Verifying MFA', code);
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-100">
      <div className="p-8 bg-white rounded shadow-md w-80">
        <h2 className="mb-4 text-xl font-bold text-center">Two-Factor Auth</h2>
        <p className="mb-4 text-sm text-gray-600 text-center">Enter the code from your authenticator app.</p>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="000000"
            className="w-full p-2 mb-4 text-center text-2xl tracking-widest border rounded"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            maxLength={6}
          />
          <button type="submit" className="w-full p-2 text-white bg-blue-600 rounded hover:bg-blue-700">
            Verify
          </button>
        </form>
      </div>
    </div>
  );
};
