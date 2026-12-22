import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Onboarding = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const { markOnboarded } = useAuth();
  const navigate = useNavigate();

  const steps = [
    {
      title: 'Welcome to RWAXVPN',
      description: 'Professional VPN for secure, private internet connection',
      icon: (
        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      )
    },
    {
      title: 'How it Works',
      description: 'Encrypt your connection and hide your IP address from prying eyes',
      icon: (
        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
      )
    },
    {
      title: 'Kill Switch',
      description: 'Automatic protection that blocks traffic if VPN drops',
      icon: (
        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      )
    },
    {
      title: 'Ready to Start',
      description: 'Click connect to secure your internet connection',
      icon: (
        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      )
    }
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      markOnboarded();
      navigate('/');
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-dark-bg to-slate-900 p-4">
      <div className="w-full max-w-lg">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between mb-2">
            {steps.map((step, index) => (
              <div key={index} className="flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                    index <= currentStep
                      ? 'bg-primary-500 text-white'
                      : 'bg-dark-border text-dark-text'
                  }`}
                >
                  {index + 1}
                </div>
              </div>
            ))}
          </div>
          <div className="h-1 bg-dark-border rounded-full overflow-hidden">
            <div
              className="h-full bg-primary-500 transition-all duration-500"
              style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Content */}
        <div className="bg-dark-card p-8 rounded-2xl shadow-2xl text-center">
          <div className="mb-6 flex justify-center">
            {steps[currentStep].icon}
          </div>
          <h2 className="text-2xl font-bold text-white mb-4">{steps[currentStep].title}</h2>
          <p className="text-dark-text mb-8">{steps[currentStep].description}</p>

          <div className="flex justify-between">
            <button
              onClick={handleBack}
              disabled={currentStep === 0}
              className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                currentStep === 0
                  ? 'opacity-50 cursor-not-allowed'
                  : 'bg-dark-border hover:bg-dark-border/50 text-white'
              }`}
            >
              Back
            </button>
            <button
              onClick={handleNext}
              className="px-6 py-2 bg-gradient-to-r from-primary-500 to-cyan-600 text-white rounded-lg font-medium hover:from-primary-600 hover:to-cyan-700 transition-all"
            >
              {currentStep === steps.length - 1 ? 'Start Using' : 'Next'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
