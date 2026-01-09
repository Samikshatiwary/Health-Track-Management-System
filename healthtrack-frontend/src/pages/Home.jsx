import React from 'react';
import { Link } from 'react-router-dom';
import { 
  FiActivity, 
  FiHeart, 
  FiShield, 
  FiTrendingUp,
  FiCheck,
  FiArrowRight 
} from 'react-icons/fi';

const Home = () => {
  const features = [
    {
      icon: FiActivity,
      title: 'Track Health Metrics',
      description: 'Monitor weight, blood pressure, heart rate, and more with ease',
    },
    {
      icon: FiHeart,
      title: 'Medicine Reminders',
      description: 'Never miss a dose with smart medication tracking and alerts',
    },
    {
      icon: FiShield,
      title: 'Secure Records',
      description: 'Store all your medical documents safely in one place',
    },
    {
      icon: FiTrendingUp,
      title: 'Health Insights',
      description: 'Visualize trends and get personalized health recommendations',
    },
  ];

  const benefits = [
    'Complete health tracking in one place',
    'Automated medication reminders',
    'Appointment scheduling and management',
    'Secure document storage',
    'Health statistics and trends',
    'Easy doctor consultations',
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="container-custom py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">H</span>
              </div>
              <span className="text-2xl font-heading font-bold text-gray-900">
                HealthTrack
              </span>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/login" className="btn btn-secondary">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary">
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container-custom py-20">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-heading font-bold text-gray-900 mb-6">
            Your Personal Health
            <span className="text-primary-600"> Companion</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Track, manage, and improve your health with our comprehensive personal
            health management system. Everything you need in one place.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link to="/register" className="btn btn-primary btn-lg">
              Start Free Today
              <FiArrowRight className="w-5 h-5 ml-2" />
            </Link>
            <Link to="/login" className="btn btn-outline btn-lg">
              Sign In
            </Link>
          </div>
        </div>

        {/* Hero Image/Illustration */}
        <div className="mt-16 max-w-5xl mx-auto">
          <div className="bg-gradient-to-br from-primary-100 to-secondary-100 rounded-2xl p-8 shadow-2xl">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Mock Dashboard Cards */}
              <div className="bg-white rounded-xl p-6 shadow-lg">
                <FiActivity className="w-8 h-8 text-primary-600 mb-4" />
                <h3 className="font-semibold text-gray-900 mb-2">Health Metrics</h3>
                <p className="text-sm text-gray-600">Track your vitals daily</p>
              </div>
              <div className="bg-white rounded-xl p-6 shadow-lg">
                <FiHeart className="w-8 h-8 text-danger-600 mb-4" />
                <h3 className="font-semibold text-gray-900 mb-2">Medicines</h3>
                <p className="text-sm text-gray-600">Never miss a dose</p>
              </div>
              <div className="bg-white rounded-xl p-6 shadow-lg">
                <FiShield className="w-8 h-8 text-success-600 mb-4" />
                <h3 className="font-semibold text-gray-900 mb-2">Records</h3>
                <p className="text-sm text-gray-600">Store securely</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-white py-20">
        <div className="container-custom">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-heading font-bold text-gray-900 mb-4">
              Everything You Need for Better Health
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Powerful features designed to help you take control of your health journey
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={index}
                  className="text-center p-6 rounded-xl hover:shadow-lg transition-shadow duration-200"
                >
                  <div className="w-16 h-16 bg-primary-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Icon className="w-8 h-8 text-primary-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20">
        <div className="container-custom">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-heading font-bold text-gray-900 mb-6">
                Why Choose HealthTrack?
              </h2>
              <p className="text-lg text-gray-600 mb-8">
                Take control of your health with our comprehensive platform designed
                to make health management simple and effective.
              </p>
              <div className="space-y-4">
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-success-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <FiCheck className="w-4 h-4 text-success-600" />
                    </div>
                    <span className="text-gray-700">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-primary-50 to-secondary-50 rounded-2xl p-8">
              <div className="space-y-6">
                <div className="bg-white rounded-xl p-6 shadow-lg">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-medium text-gray-600">Weight</span>
                    <FiTrendingUp className="w-5 h-5 text-success-600" />
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-gray-900">70</span>
                    <span className="text-gray-600">kg</span>
                  </div>
                </div>
                <div className="bg-white rounded-xl p-6 shadow-lg">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-medium text-gray-600">Heart Rate</span>
                    <FiHeart className="w-5 h-5 text-danger-600" />
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-gray-900">72</span>
                    <span className="text-gray-600">bpm</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary-600 py-20">
        <div className="container-custom text-center">
          <h2 className="text-4xl font-heading font-bold text-white mb-6">
            Ready to Take Control of Your Health?
          </h2>
          <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
            Join thousands of users who trust HealthTrack for their personal health
            management needs.
          </p>
          <Link to="/register" className="btn bg-white text-primary-600 hover:bg-gray-100 btn-lg">
            Get Started for Free
            <FiArrowRight className="w-5 h-5 ml-2" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12">
        <div className="container-custom">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-4">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold">H</span>
              </div>
              <span className="text-xl font-heading font-bold text-white">
                HealthTrack
              </span>
            </div>
            <p className="text-gray-400 mb-6">
              Your trusted personal health management companion
            </p>
            <div className="flex items-center justify-center gap-6 text-sm">
              <Link to="/privacy" className="hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <Link to="/terms" className="hover:text-white transition-colors">
                Terms of Service
              </Link>
              <Link to="/contact" className="hover:text-white transition-colors">
                Contact
              </Link>
            </div>
            <p className="text-gray-500 text-sm mt-6">
              © {new Date().getFullYear()} HealthTrack. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;