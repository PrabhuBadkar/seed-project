import React from 'react';
import { ArrowRight, TrendingUp, Users, Award, Briefcase } from 'lucide-react';
import { Button } from '../common/Button';

export const Hero: React.FC = () => {
  return (
    <section className="relative bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-0 left-0 w-96 h-96 bg-primary-200 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-200 rounded-full blur-3xl"></div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12 md:pt-8 md:pb-16 lg:pt-10 lg:pb-20 relative z-10">
        <div className="max-w-5xl mx-auto text-center">
          {/* Trust Badge */}
          <div className="inline-flex items-center gap-2.5 bg-white/80 backdrop-blur-sm border border-primary-200 rounded-full px-6 py-3 mb-8 animate-fade-in shadow-lg">
            <Award className="w-5 h-5 text-primary-600" />
            <span className="text-base sm:text-lg md:text-xl font-semibold text-gray-700">NAAC A++ Accredited | NBA Approved | Autonomous Institute</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-4 leading-tight animate-fade-in-up animate-delay-100">
            Welcome to
          </h1>
          <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold bg-gradient-to-r from-primary-600 via-blue-600 to-indigo-600 bg-clip-text text-transparent mb-6 leading-tight animate-fade-in-up animate-delay-150">
            Annasaheb Dange College of Engineering and Technology
          </h2>
          <p className="text-2xl sm:text-3xl md:text-4xl font-semibold text-gray-700 mb-6 animate-fade-in-up animate-delay-200">
            Placement Portal
          </p>

          {/* Subheadline */}
          <p className="text-base sm:text-lg md:text-xl text-gray-600 mb-10 leading-relaxed max-w-3xl mx-auto animate-fade-in animate-delay-250 px-4">
            Connecting ambitious students with top companies. Track applications, discover opportunities, 
            and launch your career—all in one place.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16 animate-fade-in animate-delay-300 px-4">
            <Button
              variant="primary"
              onClick={() => {
                const element = document.getElementById('choose-path-section');
                element?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="bg-gradient-to-r from-primary-600 to-blue-600 text-white hover:from-primary-700 hover:to-blue-700 shadow-xl hover:shadow-2xl text-base sm:text-lg px-8 py-3.5 sm:py-4 font-semibold transition-all duration-300"
            >
              Get Started Free
              <ArrowRight className="w-5 h-5 ml-2 inline" />
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                const element = document.getElementById('about');
                element?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="bg-white text-primary-600 border-2 border-primary-200 hover:bg-primary-50 text-base sm:text-lg px-8 py-3.5 sm:py-4 font-semibold transition-all duration-300 shadow-md"
            >
              Learn More
            </Button>
          </div>

          {/* Placement Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 max-w-6xl mx-auto animate-fade-in animate-delay-400 px-4">
            {/* Students Placed */}
            <div className="bg-white/90 backdrop-blur-sm border-2 border-primary-200 rounded-2xl p-4 sm:p-5 hover:bg-white hover:shadow-xl transition-all duration-300 hover:scale-105 flex items-center gap-3">
              <div className="flex-shrink-0 w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-primary-100 to-primary-200 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 sm:w-7 sm:h-7 text-primary-600" />
              </div>
              <div className="flex-1 text-left">
                <div className="text-2xl sm:text-3xl font-bold text-gray-900 leading-tight">1000+</div>
                <div className="text-xs sm:text-sm text-gray-600 font-medium leading-tight">Active Students</div>
              </div>
            </div>

            {/* Partner Companies */}
            <div className="bg-white/90 backdrop-blur-sm border-2 border-blue-200 rounded-2xl p-4 sm:p-5 hover:bg-white hover:shadow-xl transition-all duration-300 hover:scale-105 flex items-center gap-3">
              <div className="flex-shrink-0 w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-blue-100 to-blue-200 rounded-xl flex items-center justify-center">
                <Briefcase className="w-6 h-6 sm:w-7 sm:h-7 text-blue-600" />
              </div>
              <div className="flex-1 text-left">
                <div className="text-2xl sm:text-3xl font-bold text-gray-900 leading-tight">50+</div>
                <div className="text-xs sm:text-sm text-gray-600 font-medium leading-tight">Partner Companies</div>
              </div>
            </div>

            {/* Placement Rate */}
            <div className="bg-white/90 backdrop-blur-sm border-2 border-emerald-200 rounded-2xl p-4 sm:p-5 hover:bg-white hover:shadow-xl transition-all duration-300 hover:scale-105 flex items-center gap-3">
              <div className="flex-shrink-0 w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-emerald-100 to-emerald-200 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 sm:w-7 sm:h-7 text-emerald-600" />
              </div>
              <div className="flex-1 text-left">
                <div className="text-2xl sm:text-3xl font-bold text-gray-900 leading-tight">83%</div>
                <div className="text-xs sm:text-sm text-gray-600 font-medium leading-tight">Placement Rate</div>
              </div>
            </div>

            {/* Average Package */}
            <div className="bg-white/90 backdrop-blur-sm border-2 border-indigo-200 rounded-2xl p-4 sm:p-5 hover:bg-white hover:shadow-xl transition-all duration-300 hover:scale-105 flex items-center gap-3">
              <div className="flex-shrink-0 w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-indigo-100 to-indigo-200 rounded-xl flex items-center justify-center">
                <Award className="w-6 h-6 sm:w-7 sm:h-7 text-indigo-600" />
              </div>
              <div className="flex-1 text-left">
                <div className="text-2xl sm:text-3xl font-bold text-gray-900 leading-tight">₹5.2L</div>
                <div className="text-xs sm:text-sm text-gray-600 font-medium leading-tight">Avg Package</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Wave Divider */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
          <path d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="#F9FAFB"/>
        </svg>
      </div>
    </section>
  );
};
