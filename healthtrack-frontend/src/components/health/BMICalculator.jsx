import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { FiActivity, FiTrendingUp, FiTrendingDown } from 'react-icons/fi';
import { calculateBMI } from '@/api/healthMetrices.api';
import { BMI_CATEGORIES } from '@/utils/constants';
import { Spinner } from '../common/Loader';
import toast from 'react-hot-toast';

const BMICalculator = () => {
  const [result, setResult] = useState(null);
  const [isCalculating, setIsCalculating] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    defaultValues: {
      weight: '',
      height: '',
    },
  });

  const onSubmit = async (data) => {
    setIsCalculating(true);
    try {
      const response = await calculateBMI({
        weight: parseFloat(data.weight),
        height: parseFloat(data.height),
      });
      setResult(response.data);
    } catch (error) {
      toast.error('Failed to calculate BMI');
    } finally {
      setIsCalculating(false);
    }
  };

  const getBMIColor = (bmi) => {
    const bmiValue = parseFloat(bmi);
    if (bmiValue < 18.5) return 'warning';
    if (bmiValue >= 18.5 && bmiValue < 25) return 'success';
    if (bmiValue >= 25 && bmiValue < 30) return 'warning';
    return 'danger';
  };

  const colorClasses = {
    success: {
      bg: 'bg-success-50',
      text: 'text-success-600',
      border: 'border-success-200',
    },
    warning: {
      bg: 'bg-warning-50',
      text: 'text-warning-600',
      border: 'border-warning-200',
    },
    danger: {
      bg: 'bg-danger-50',
      text: 'text-danger-600',
      border: 'border-danger-200',
    },
  };

  return (
    <div className="card">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-primary-50 rounded-lg flex items-center justify-center">
          <FiActivity className="w-6 h-6 text-primary-600" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-gray-900">BMI Calculator</h2>
          <p className="text-sm text-gray-600">
            Calculate your Body Mass Index
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Weight Input */}
        <div>
          <label className="label">Weight (kg) *</label>
          <input
            type="number"
            step="0.1"
            {...register('weight', {
              required: 'Weight is required',
              min: { value: 20, message: 'Weight must be at least 20 kg' },
              max: { value: 300, message: 'Weight must be less than 300 kg' },
            })}
            placeholder="70"
            className={`input ${errors.weight ? 'input-error' : ''}`}
          />
          {errors.weight && (
            <p className="mt-1 text-sm text-danger-600">
              {errors.weight.message}
            </p>
          )}
        </div>

        {/* Height Input */}
        <div>
          <label className="label">Height (cm) *</label>
          <input
            type="number"
            step="0.1"
            {...register('height', {
              required: 'Height is required',
              min: { value: 100, message: 'Height must be at least 100 cm' },
              max: { value: 250, message: 'Height must be less than 250 cm' },
            })}
            placeholder="175"
            className={`input ${errors.height ? 'input-error' : ''}`}
          />
          {errors.height && (
            <p className="mt-1 text-sm text-danger-600">
              {errors.height.message}
            </p>
          )}
        </div>

        {/* Calculate Button */}
        <button
          type="submit"
          className="btn btn-primary w-full"
          disabled={isCalculating}
        >
          {isCalculating ? (
            <>
              <Spinner className="mr-2" />
              Calculating...
            </>
          ) : (
            'Calculate BMI'
          )}
        </button>
      </form>

      {/* Result Display */}
      {result && (
        <div className="mt-6 pt-6 border-t border-gray-200 animate-fade-in">
          <div
            className={`
              p-6 rounded-lg border-2
              ${colorClasses[getBMIColor(result.bmi)].bg}
              ${colorClasses[getBMIColor(result.bmi)].border}
            `}
          >
            <div className="text-center mb-4">
              <p className="text-sm text-gray-600 mb-2">Your BMI is</p>
              <p
                className={`text-5xl font-bold ${
                  colorClasses[getBMIColor(result.bmi)].text
                }`}
              >
                {result.bmi}
              </p>
            </div>

            <div className="text-center mb-4">
              <span
                className={`
                  inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold
                  ${colorClasses[getBMIColor(result.bmi)].bg}
                  ${colorClasses[getBMIColor(result.bmi)].text}
                `}
              >
                {result.category}
              </span>
            </div>

            <div
              className={`
                p-4 rounded-lg
                ${colorClasses[getBMIColor(result.bmi)].bg}
              `}
            >
              <p className="text-sm text-gray-700 font-medium mb-2">
                Recommendation:
              </p>
              <p className="text-sm text-gray-600">{result.recommendation}</p>
            </div>
          </div>

          {/* BMI Categories Reference */}
          <div className="mt-6 space-y-2">
            <p className="text-sm font-medium text-gray-700 mb-3">
              BMI Categories:
            </p>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-2 bg-warning-50 rounded-lg">
                <span className="text-sm text-gray-700">Underweight</span>
                <span className="text-sm font-medium text-gray-900">
                  &lt; 18.5
                </span>
              </div>
              <div className="flex items-center justify-between p-2 bg-success-50 rounded-lg">
                <span className="text-sm text-gray-700">Normal weight</span>
                <span className="text-sm font-medium text-gray-900">
                  18.5 - 24.9
                </span>
              </div>
              <div className="flex items-center justify-between p-2 bg-warning-50 rounded-lg">
                <span className="text-sm text-gray-700">Overweight</span>
                <span className="text-sm font-medium text-gray-900">
                  25 - 29.9
                </span>
              </div>
              <div className="flex items-center justify-between p-2 bg-danger-50 rounded-lg">
                <span className="text-sm text-gray-700">Obese</span>
                <span className="text-sm font-medium text-gray-900">≥ 30</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BMICalculator;