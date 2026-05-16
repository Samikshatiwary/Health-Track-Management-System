import React, { useState } from 'react';
import { useParams, useNavigate, Navigate } from 'react-router-dom';
import { FiCheck, FiX } from 'react-icons/fi';
import { useAuthStore, useProfileStore, useHealthStore } from '@/store';

const AcceptInvite = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const { acceptInvite, setActiveProfile } = useProfileStore();
  const { clearAllData } = useHealthStore();
  const [status, setStatus] = useState('idle'); // idle | accepting | done | failed
  const [error, setError] = useState(null);

  if (!isAuthenticated) {
    return (
      <Navigate
        to={`/login?next=${encodeURIComponent(`/invites/${token}`)}`}
        replace
      />
    );
  }

  const handleAccept = async () => {
    setStatus('accepting');
    setError(null);
    try {
      const response = await acceptInvite(token);
      setActiveProfile(response.data.profile._id);
      clearAllData();
      setStatus('done');
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not accept invite');
      setStatus('failed');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="card max-w-md w-full text-center">
        <h1 className="text-2xl font-heading font-bold text-gray-900 mb-2">
          Caregiver invite
        </h1>
        <p className="text-gray-600 mb-6 text-sm">
          You've been invited to manage someone's HealthTrack profile. Accept to
          gain access.
        </p>

        {status === 'idle' && (
          <button onClick={handleAccept} className="btn btn-primary w-full">
            Accept invite
          </button>
        )}
        {status === 'accepting' && (
          <p className="text-gray-500 text-sm">Accepting…</p>
        )}
        {status === 'done' && (
          <div className="text-success-600 flex items-center justify-center gap-2">
            <FiCheck /> Accepted! Redirecting…
          </div>
        )}
        {status === 'failed' && (
          <>
            <div className="text-danger-600 flex items-center justify-center gap-2 mb-3">
              <FiX /> {error}
            </div>
            <button onClick={() => navigate('/dashboard')} className="btn btn-outline w-full">
              Back to dashboard
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default AcceptInvite;
