import React from 'react';
import { Button } from '../common/Button';
import { LucideIcon, ArrowRight, CheckCircle } from 'lucide-react';

interface RoleCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  benefits: string[];
  onLogin: () => void;
  onRegister: () => void;
  variant: 'student' | 'recruiter';
}

export const RoleCard: React.FC<RoleCardProps> = ({
  icon: Icon,
  title,
  description,
  benefits,
  onLogin,
  onRegister,
  variant,
}) => {
  const variantStyles = {
    student: {
      gradient: 'from-blue-500 to-primary-600',
      iconBg: 'from-blue-50 to-blue-100',
      iconColor: 'text-blue-600',
      border: 'border-blue-200',
      hoverBorder: 'hover:border-blue-400',
    },
    recruiter: {
      gradient: 'from-emerald-500 to-teal-600',
      iconBg: 'from-emerald-50 to-emerald-100',
      iconColor: 'text-emerald-600',
      border: 'border-emerald-200',
      hoverBorder: 'hover:border-emerald-400',
    },
  };

  const styles = variantStyles[variant];

  return (
    <div className={`relative bg-white rounded-2xl border-2 ${styles.border} ${styles.hoverBorder} shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 overflow-hidden group h-full flex flex-col`}>
      {/* Gradient Header */}
      <div className={`h-2 bg-gradient-to-r ${styles.gradient}`}></div>
      
      <div className="p-6 sm:p-8 lg:p-10 flex-1 flex flex-col">
        {/* Icon */}
        <div className="flex justify-center mb-6">
          <div className={`w-20 h-20 sm:w-24 sm:h-24 bg-gradient-to-br ${styles.iconBg} rounded-2xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform duration-300`}>
            <Icon className={`w-10 h-10 sm:w-12 sm:h-12 ${styles.iconColor}`} strokeWidth={2.5} />
          </div>
        </div>

        {/* Title */}
        <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 text-center mb-4">
          {title}
        </h3>

        {/* Description */}
        <p className="text-base sm:text-lg text-gray-600 text-center mb-8 leading-relaxed">
          {description}
        </p>

        {/* Benefits */}
        <div className="space-y-3.5 mb-8 flex-1">
          {benefits.map((benefit, index) => (
            <div key={index} className="flex items-start gap-3">
              <CheckCircle className={`w-5 h-5 sm:w-6 sm:h-6 ${styles.iconColor} flex-shrink-0 mt-0.5`} />
              <span className="text-sm sm:text-base text-gray-700 leading-relaxed">{benefit}</span>
            </div>
          ))}
        </div>

        {/* Buttons */}
        <div className="space-y-3 mt-auto">
          <Button
            variant="primary"
            onClick={onLogin}
            fullWidth
            className={`bg-gradient-to-r ${styles.gradient} border-0 text-base sm:text-lg py-3.5 sm:py-4 font-semibold shadow-md hover:shadow-xl transition-all duration-300`}
          >
            Sign In
            <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 ml-2 inline" />
          </Button>
          <Button
            variant="secondary"
            onClick={onRegister}
            fullWidth
            className={`${styles.border} ${styles.iconColor} hover:${styles.iconBg.replace('from-', 'bg-').split(' ')[0]} text-base sm:text-lg py-3.5 sm:py-4 font-semibold transition-all duration-300`}
          >
            Create Account
          </Button>
        </div>
      </div>

      {/* Corner Badge */}
      <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <div className={`w-2.5 h-2.5 rounded-full bg-gradient-to-r ${styles.gradient} animate-pulse shadow-lg`}></div>
      </div>
    </div>
  );
};
