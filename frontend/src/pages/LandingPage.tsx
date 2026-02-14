import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Rocket, Target } from 'lucide-react';
import { Navbar } from '../components/landing/Navbar';
import { Hero } from '../components/landing/Hero';
import { RoleCard } from '../components/landing/RoleCard';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = React.useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  });
  const [formErrors, setFormErrors] = React.useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submitSuccess, setSubmitSuccess] = React.useState(false);

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!formData.name.trim()) {
      errors.name = 'Name is required';
    } else if (formData.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters';
    }

    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }

    if (!formData.phone.trim()) {
      errors.phone = 'Phone number is required';
    } else if (!/^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,5}[)]?[-\s.]?[0-9]{4,6}$/.test(formData.phone)) {
      errors.phone = 'Please enter a valid phone number';
    }

    if (!formData.message.trim()) {
      errors.message = 'Message is required';
    } else if (formData.message.trim().length < 10) {
      errors.message = 'Message must be at least 10 characters';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error for this field when user starts typing
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    
    // Simulate API call
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      console.log('Form submitted:', formData);
      setSubmitSuccess(true);
      setFormData({ name: '', email: '', phone: '', message: '' });
      
      // Reset success message after 5 seconds
      setTimeout(() => setSubmitSuccess(false), 5000);
    } catch (error) {
      console.error('Form submission error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const roles = [
    {
      icon: Rocket,
      title: 'For Students',
      description: 'Access exclusive job opportunities and connect with top companies hiring from ADCET',
      benefits: [
        'One-click applications to 50+ partner companies',
        'Real-time application tracking and updates',
        'Personalized job recommendations',
        'Career resources and interview preparation',
      ],
      loginPath: '/student/login',
      registerPath: '/student/register',
      variant: 'student' as const,
    },
    {
      icon: Target,
      title: 'For Recruiters',
      description: 'Connect with pre-screened, qualified candidates from ADCET\'s top engineering programs',
      benefits: [
        'Access to 1000+ pre-screened candidates',
        'Advanced filtering and search capabilities',
        'Automated interview scheduling',
        'Detailed analytics and hiring insights',
      ],
      loginPath: '/recruiter/login',
      registerPath: '/recruiter/register',
      variant: 'recruiter' as const,
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Navigation */}
      <Navbar />

      {/* Hero Section */}
      <Hero />

      {/* Main Content */}
      <main id="choose-path-section" className="flex-1 bg-gray-50 py-16 sm:py-20 md:py-24 scroll-mt-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Heading */}
          <div className="text-center mb-12 sm:mb-16 animate-fade-in-up">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-4 sm:mb-6">
              Choose Your Path
            </h2>
            <p className="text-base sm:text-lg md:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed px-4">
              Whether you're a student looking to launch your career or a recruiter seeking top talent, 
              we've got you covered
            </p>
          </div>

          {/* Role Cards */}
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 lg:gap-10">
              {roles.map((role, index) => (
                <div
                  key={role.title}
                  className={`animate-fade-in-up ${
                    index === 0 ? 'animate-delay-200' : 'animate-delay-400'
                  }`}
                >
                  <RoleCard
                    icon={role.icon}
                    title={role.title}
                    description={role.description}
                    benefits={role.benefits}
                    onLogin={() => navigate(role.loginPath)}
                    onRegister={() => navigate(role.registerPath)}
                    variant={role.variant}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* TPO Access Info */}
          <div className="mt-16 sm:mt-20 text-center animate-fade-in animate-delay-600">
            <div className="inline-block bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-2xl px-6 sm:px-10 py-6 sm:py-7 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 max-w-2xl mx-4">
              <p className="text-base sm:text-lg text-gray-800 leading-relaxed">
                <span className="font-bold text-primary-600">TPO Staff:</span> Contact your administrator for secure access credentials
              </p>
              <p className="text-sm sm:text-base text-gray-600 mt-2">Dedicated support available 24/7</p>
            </div>
          </div>
        </div>
      </main>

      {/* About Section - Proper UI/UX with Right Alignment */}
      <section id="about" className="bg-white py-16 sm:py-20 md:py-24 scroll-mt-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            {/* Section Header - Centered */}
            <div className="text-center mb-12 sm:mb-16 animate-fade-in-up">
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                About ADCET Placement Portal
              </h2>
              <div className="w-24 h-1 bg-gradient-to-r from-primary-500 to-indigo-600 mx-auto rounded-full"></div>
            </div>

            {/* Content Grid - Visual Left, Content Right */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
              {/* Visual Element - Left Side */}
              <div className="animate-fade-in-up">
                <div className="relative">
                  {/* Decorative Background */}
                  <div className="absolute -inset-4 bg-gradient-to-br from-primary-100 to-indigo-100 rounded-3xl opacity-50 blur-xl"></div>
                  
                  {/* Main Card */}
                  <div className="relative bg-gradient-to-br from-primary-500 to-indigo-600 rounded-2xl p-8 shadow-2xl">
                    <div className="space-y-6 text-white">
                      <div className="flex items-start gap-4">
                        <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                          <Rocket className="w-7 h-7" />
                        </div>
                        <div>
                          <p className="font-bold text-lg mb-1">Innovation</p>
                          <p className="text-sm text-white/90 leading-relaxed">Cutting-edge platform with modern technology stack</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-4">
                        <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                          <Target className="w-7 h-7" />
                        </div>
                        <div>
                          <p className="font-bold text-lg mb-1">Excellence</p>
                          <p className="text-sm text-white/90 leading-relaxed">Quality-focused approach to career development</p>
                        </div>
                      </div>
                    </div>
                    
                    {/* Stats at Bottom */}
                    <div className="mt-8 pt-6 border-t border-white/20 grid grid-cols-2 gap-4">
                      <div className="text-center">
                        <p className="text-3xl font-bold">1000+</p>
                        <p className="text-sm text-white/80 mt-1">Active Students</p>
                      </div>
                      <div className="text-center">
                        <p className="text-3xl font-bold">50+</p>
                        <p className="text-sm text-white/80 mt-1">Partner Companies</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Content - Right Side */}
              <div className="animate-fade-in-up animate-delay-200">
                <div className="space-y-6 text-gray-600 text-base sm:text-lg leading-relaxed">
                  <p className="text-justify">
                    The Annasaheb Dange College of Engineering and Technology (ADCET) Placement Portal 
                    is a comprehensive platform designed to bridge the gap between talented students and 
                    leading recruiters.
                  </p>
                  <p className="text-justify">
                    Our mission is to empower students with seamless access to career opportunities while 
                    providing recruiters with a streamlined process to discover and hire top engineering talent.
                  </p>
                  <p className="text-justify">
                    With advanced features like real-time application tracking, personalized job recommendations, 
                    and automated interview scheduling, we're revolutionizing campus placements.
                  </p>
                  
                  {/* Feature Highlights */}
                  <div className="mt-8 space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0 mt-1">
                        <div className="w-2 h-2 rounded-full bg-primary-600"></div>
                      </div>
                      <p className="text-gray-700">Seamless one-click applications to 50+ partner companies</p>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0 mt-1">
                        <div className="w-2 h-2 rounded-full bg-primary-600"></div>
                      </div>
                      <p className="text-gray-700">Real-time tracking and personalized recommendations</p>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0 mt-1">
                        <div className="w-2 h-2 rounded-full bg-primary-600"></div>
                      </div>
                      <p className="text-gray-700">Automated scheduling and comprehensive analytics</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section - Proper UI/UX with Right Alignment */}
      <section id="contact" className="bg-gray-50 py-16 sm:py-20 md:py-24 scroll-mt-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            {/* Section Header - Centered */}
            <div className="text-center mb-12 sm:mb-16 animate-fade-in-up">
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                Get In Touch
              </h2>
              <div className="w-24 h-1 bg-gradient-to-r from-green-500 to-teal-600 mx-auto rounded-full"></div>
              <p className="text-base sm:text-lg text-gray-600 mt-6 max-w-2xl mx-auto">
                Have questions? We're here to help you succeed in your placement journey
              </p>
            </div>

            {/* Content Grid - Form Left, Contact Info Right */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
              {/* Contact Form - Left Side */}
              <div className="animate-fade-in-up">
                <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8 border border-gray-200">
                  <h3 className="text-xl font-bold text-gray-900 mb-6">Send us a Message</h3>
                  
                  {/* Success Message */}
                  {submitSuccess && (
                    <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                      <p className="text-green-800 text-sm font-medium">✓ Message sent successfully! We'll get back to you soon.</p>
                    </div>
                  )}
                  
                  <form className="space-y-5" onSubmit={handleSubmit}>
                    <div>
                      <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-2">
                        Full Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="name"
                        name="name"
                        type="text"
                        value={formData.name}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 border ${
                          formErrors.name ? 'border-red-500' : 'border-gray-300'
                        } rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none`}
                        placeholder="John Doe"
                        aria-required="true"
                        aria-invalid={!!formErrors.name}
                        aria-describedby={formErrors.name ? 'name-error' : undefined}
                      />
                      {formErrors.name && (
                        <p id="name-error" className="mt-1 text-sm text-red-600">{formErrors.name}</p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                        Email Address <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 border ${
                          formErrors.email ? 'border-red-500' : 'border-gray-300'
                        } rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none`}
                        placeholder="john.doe@example.com"
                        aria-required="true"
                        aria-invalid={!!formErrors.email}
                        aria-describedby={formErrors.email ? 'email-error' : undefined}
                      />
                      {formErrors.email && (
                        <p id="email-error" className="mt-1 text-sm text-red-600">{formErrors.email}</p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="phone" className="block text-sm font-semibold text-gray-700 mb-2">
                        Phone Number <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 border ${
                          formErrors.phone ? 'border-red-500' : 'border-gray-300'
                        } rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none`}
                        placeholder="+91 98765 43210"
                        aria-required="true"
                        aria-invalid={!!formErrors.phone}
                        aria-describedby={formErrors.phone ? 'phone-error' : undefined}
                      />
                      {formErrors.phone && (
                        <p id="phone-error" className="mt-1 text-sm text-red-600">{formErrors.phone}</p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="message" className="block text-sm font-semibold text-gray-700 mb-2">
                        Message <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        id="message"
                        name="message"
                        rows={5}
                        value={formData.message}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 border ${
                          formErrors.message ? 'border-red-500' : 'border-gray-300'
                        } rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none resize-none`}
                        placeholder="How can we help you?"
                        aria-required="true"
                        aria-invalid={!!formErrors.message}
                        aria-describedby={formErrors.message ? 'message-error' : undefined}
                      ></textarea>
                      {formErrors.message && (
                        <p id="message-error" className="mt-1 text-sm text-red-600">{formErrors.message}</p>
                      )}
                    </div>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className={`w-full bg-gradient-to-r from-primary-600 to-indigo-600 text-white font-semibold py-3.5 px-6 rounded-lg transition-all duration-300 transform shadow-lg hover:shadow-xl ${
                        isSubmitting
                          ? 'opacity-70 cursor-not-allowed'
                          : 'hover:from-primary-700 hover:to-indigo-700 hover:scale-[1.02]'
                      }`}
                      aria-label="Submit contact form"
                    >
                      {isSubmitting ? (
                        <span className="flex items-center justify-center gap-2">
                          <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Sending...
                        </span>
                      ) : (
                        'Send Message'
                      )}
                    </button>
                  </form>
                </div>
              </div>

              {/* Contact Information - Right Side */}
              <div className="animate-fade-in-up animate-delay-200 space-y-6">
                {/* Contact Info Card */}
                <div className="bg-gradient-to-br from-green-500 to-teal-600 rounded-2xl p-8 shadow-xl text-white">
                  <h3 className="text-2xl font-bold mb-6">Contact Information</h3>
                  <div className="space-y-6">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-white/90 uppercase tracking-wide mb-1">Location</p>
                        <p className="text-lg font-medium">Ashta, Sangli, Maharashtra</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-white/90 uppercase tracking-wide mb-1">Email</p>
                        <p className="text-lg font-medium">placement@adcet.in</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-white/90 uppercase tracking-wide mb-1">Phone</p>
                        <p className="text-lg font-medium">+91 (233) 123-4567</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Additional Info */}
                <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
                  <h4 className="font-bold text-gray-900 mb-4">Office Hours</h4>
                  <div className="space-y-2 text-gray-600">
                    <div className="flex justify-between">
                      <span className="font-medium">Monday - Friday:</span>
                      <span>9:00 AM - 5:00 PM</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium">Saturday:</span>
                      <span>9:00 AM - 1:00 PM</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium">Sunday:</span>
                      <span>Closed</span>
                    </div>
                  </div>
                </div>

                {/* Support Badge */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl p-5 text-center">
                  <p className="text-sm font-semibold text-gray-900">24/7 Support Available</p>
                  <p className="text-xs text-gray-600 mt-1">We're here to help you anytime</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-12 sm:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            {/* Footer Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12 mb-8">
              {/* About Column */}
              <div>
                <h4 className="text-lg font-bold text-gray-900 mb-4">About ADCET</h4>
                <p className="text-sm text-gray-600 leading-relaxed mb-4">
                  Empowering students with career opportunities and connecting top talent with leading companies.
                </p>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span>Ashta, Sangli, Maharashtra</span>
                </div>
              </div>

              {/* Quick Links Column */}
              <div>
                <h4 className="text-lg font-bold text-gray-900 mb-4">Quick Links</h4>
                <ul className="space-y-2">
                  <li>
                    <a href="#about" onClick={(e) => { e.preventDefault(); document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' }); }} className="text-sm text-gray-600 hover:text-primary-600 transition-colors">
                      About Us
                    </a>
                  </li>
                  <li>
                    <a href="#contact" onClick={(e) => { e.preventDefault(); document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }); }} className="text-sm text-gray-600 hover:text-primary-600 transition-colors">
                      Contact
                    </a>
                  </li>
                  <li>
                    <a href="#choose-path-section" onClick={(e) => { e.preventDefault(); document.getElementById('choose-path-section')?.scrollIntoView({ behavior: 'smooth' }); }} className="text-sm text-gray-600 hover:text-primary-600 transition-colors">
                      Get Started
                    </a>
                  </li>
                  <li>
                    <a href="#" className="text-sm text-gray-600 hover:text-primary-600 transition-colors">
                      Privacy Policy
                    </a>
                  </li>
                  <li>
                    <a href="#" className="text-sm text-gray-600 hover:text-primary-600 transition-colors">
                      Terms of Service
                    </a>
                  </li>
                </ul>
              </div>

              {/* For Students Column */}
              <div>
                <h4 className="text-lg font-bold text-gray-900 mb-4">For Students</h4>
                <ul className="space-y-2">
                  <li>
                    <button onClick={() => navigate('/student/login')} className="text-sm text-gray-600 hover:text-primary-600 transition-colors text-left">
                      Student Login
                    </button>
                  </li>
                  <li>
                    <button onClick={() => navigate('/student/register')} className="text-sm text-gray-600 hover:text-primary-600 transition-colors text-left">
                      Student Registration
                    </button>
                  </li>
                  <li>
                    <a href="#" className="text-sm text-gray-600 hover:text-primary-600 transition-colors">
                      Job Opportunities
                    </a>
                  </li>
                  <li>
                    <a href="#" className="text-sm text-gray-600 hover:text-primary-600 transition-colors">
                      Career Resources
                    </a>
                  </li>
                  <li>
                    <a href="#" className="text-sm text-gray-600 hover:text-primary-600 transition-colors">
                      FAQs
                    </a>
                  </li>
                </ul>
              </div>

              {/* For Recruiters Column */}
              <div>
                <h4 className="text-lg font-bold text-gray-900 mb-4">For Recruiters</h4>
                <ul className="space-y-2">
                  <li>
                    <button onClick={() => navigate('/recruiter/login')} className="text-sm text-gray-600 hover:text-primary-600 transition-colors text-left">
                      Recruiter Login
                    </button>
                  </li>
                  <li>
                    <button onClick={() => navigate('/recruiter/register')} className="text-sm text-gray-600 hover:text-primary-600 transition-colors text-left">
                      Recruiter Registration
                    </button>
                  </li>
                  <li>
                    <a href="#" className="text-sm text-gray-600 hover:text-primary-600 transition-colors">
                      Post a Job
                    </a>
                  </li>
                  <li>
                    <a href="#" className="text-sm text-gray-600 hover:text-primary-600 transition-colors">
                      Browse Candidates
                    </a>
                  </li>
                  <li>
                    <a href="#" className="text-sm text-gray-600 hover:text-primary-600 transition-colors">
                      Pricing
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            {/* Divider */}
            <div className="border-t border-gray-200 my-8"></div>

            {/* Bottom Footer */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="text-center md:text-left">
                <p className="text-sm font-semibold text-gray-900">
                  © {new Date().getFullYear()} Annasaheb Dange College Of Engineering and Technology
                </p>
                <p className="text-xs text-gray-600 mt-1">Empowering careers, connecting futures</p>
              </div>
              
              {/* Social Links */}
              <div className="flex items-center gap-4">
                <a href="#" className="w-10 h-10 rounded-full bg-gray-100 hover:bg-primary-100 flex items-center justify-center transition-colors" aria-label="Facebook">
                  <svg className="w-5 h-5 text-gray-600 hover:text-primary-600" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-gray-100 hover:bg-primary-100 flex items-center justify-center transition-colors" aria-label="Twitter">
                  <svg className="w-5 h-5 text-gray-600 hover:text-primary-600" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
                  </svg>
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-gray-100 hover:bg-primary-100 flex items-center justify-center transition-colors" aria-label="LinkedIn">
                  <svg className="w-5 h-5 text-gray-600 hover:text-primary-600" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                  </svg>
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-gray-100 hover:bg-primary-100 flex items-center justify-center transition-colors" aria-label="Instagram">
                  <svg className="w-5 h-5 text-gray-600 hover:text-primary-600" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06l.045.03zm0 3.678c-3.405 0-6.162 2.76-6.162 6.162 0 3.405 2.76 6.162 6.162 6.162 3.405 0 6.162-2.76 6.162-6.162 0-3.405-2.76-6.162-6.162-6.162zM12 16c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm7.846-10.405c0 .795-.646 1.44-1.44 1.44-.795 0-1.44-.646-1.44-1.44 0-.794.646-1.439 1.44-1.439.793-.001 1.44.645 1.44 1.439z"/>
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
