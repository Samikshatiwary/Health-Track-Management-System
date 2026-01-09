import React from 'react';
import { Link } from 'react-router-dom';
import { FiHome, FiArrowLeft } from 'react-icons/fi';

const NotFound = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50 flex items-center justify-center p-4">
      <div className="text-center">
        {/* 404 Illustration */}
        <div className="mb-8">
          <h1 className="text-9xl font-bold text-primary-600">404</h1>
          <div className="w-24 h-1 bg-primary-600 mx-auto mt-4"></div>
        </div>

        {/* Message */}
        <h2 className="text-3xl font-heading font-bold text-gray-900 mb-4">
          Page Not Found
        </h2>
        <p className="text-lg text-gray-600 mb-8 max-w-md mx-auto">
          Sorry, the page you're looking for doesn't exist or has been moved.
        </p>

        {/* Actions */}
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={() => window.history.back()}
            className="btn btn-secondary flex items-center gap-2"
          >
            <FiArrowLeft className="w-5 h-5" />
            Go Back
          </button>
          <Link to="/dashboard" className="btn btn-primary flex items-center gap-2">
            <FiHome className="w-5 h-5" />
            Go Home
          </Link>
        </div>

        {/* Help Text */}
        <p className="text-sm text-gray-500 mt-8">
          If you believe this is an error, please{' '}
          <Link to="/contact" className="text-primary-600 hover:underline">
            contact support
          </Link>
        </p>
      </div>
    </div>
  );
};

export default NotFound;