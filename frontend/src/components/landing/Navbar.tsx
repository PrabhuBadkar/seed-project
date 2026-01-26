import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

export const Navbar: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSmoothScroll = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    e.preventDefault();
    const element = document.querySelector(targetId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setIsMobileMenuOpen(false); // Close mobile menu after navigation
  };

  // Close mobile menu on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMobileMenuOpen(false);
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMobileMenuOpen]);

  return (
    <nav className={`bg-white border-b border-gray-200 sticky top-0 z-50 transition-shadow duration-300 ${
      isScrolled ? 'shadow-md' : 'shadow-sm'
    }`}>
      <div className="container mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-20 sm:h-24">
          {/* Left: Logos */}
          <div className="flex items-center gap-3 animate-slide-in-left flex-shrink-0">
            <img
              src="/logo/Sant-logo.png"
              alt="Sant Dyaneshwar Trust"
              className="h-10 w-10 sm:h-12 sm:w-12 object-contain transition-transform duration-300 hover:scale-110"
            />
            <div className="h-8 sm:h-10 w-px bg-gray-300"></div>
            <img
              src="/logo/ADCET.png"
              alt="ADCET"
              className="h-10 sm:h-12 object-contain transition-transform duration-300 hover:scale-110"
            />
          </div>

          {/* Center: College Name and Navigation */}
          <div className="hidden lg:flex flex-col items-center justify-center flex-1 mx-8 animate-fade-in">
            <div className="text-center">
              <p className="text-base xl:text-lg font-bold text-gray-900 leading-tight">
                Annasaheb Dange College Of Engineering and Technology
              </p>
              <p className="text-sm text-gray-600 mt-1">
                Placement Portal
              </p>
            </div>
            <div className="flex items-center gap-8 mt-3">
              <a
                href="#about"
                onClick={(e) => handleSmoothScroll(e, '#about')}
                className="text-sm font-medium text-gray-600 hover:text-primary-600 transition-all duration-200 hover:scale-105"
              >
                About
              </a>
              <a
                href="#contact"
                onClick={(e) => handleSmoothScroll(e, '#contact')}
                className="text-sm font-medium text-gray-600 hover:text-primary-600 transition-all duration-200 hover:scale-105"
              >
                Contact
              </a>
            </div>
          </div>

          {/* Right: Mobile College Name & Menu Button */}
          <div className="flex lg:hidden flex-1 justify-end items-center gap-4 animate-slide-in-right">
            <div className="text-right">
              <p className="text-xs sm:text-sm font-bold text-gray-900 leading-tight">
                ADCET
              </p>
              <p className="text-xs text-gray-600">
                Placement Portal
              </p>
            </div>
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              aria-label="Toggle mobile menu"
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6 text-gray-700" />
              ) : (
                <Menu className="w-6 h-6 text-gray-700" />
              )}
            </button>
          </div>

          {/* Right: Spacer for desktop (to balance the layout) */}
          <div className="hidden lg:block w-32 xl:w-40"></div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {isMobileMenuOpen && (
        <>
          {/* Overlay */}
          <div
            className="fixed inset-0 bg-black/50 z-40 lg:hidden animate-fade-in"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-hidden="true"
          ></div>

          {/* Drawer */}
          <div className="fixed top-0 right-0 bottom-0 w-64 bg-white shadow-2xl z-50 lg:hidden animate-slide-in-right">
            <div className="flex flex-col h-full">
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200">
                <div>
                  <p className="text-sm font-bold text-gray-900">Menu</p>
                  <p className="text-xs text-gray-600">Navigation</p>
                </div>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5 text-gray-700" />
                </button>
              </div>

              {/* Navigation Links */}
              <nav className="flex-1 p-6">
                <div className="space-y-2">
                  <a
                    href="#about"
                    onClick={(e) => handleSmoothScroll(e, '#about')}
                    className="block px-4 py-3 text-base font-medium text-gray-700 hover:bg-primary-50 hover:text-primary-600 rounded-lg transition-all duration-200"
                  >
                    About
                  </a>
                  <a
                    href="#contact"
                    onClick={(e) => handleSmoothScroll(e, '#contact')}
                    className="block px-4 py-3 text-base font-medium text-gray-700 hover:bg-primary-50 hover:text-primary-600 rounded-lg transition-all duration-200"
                  >
                    Contact
                  </a>
                  <a
                    href="#choose-path-section"
                    onClick={(e) => handleSmoothScroll(e, '#choose-path-section')}
                    className="block px-4 py-3 text-base font-medium text-gray-700 hover:bg-primary-50 hover:text-primary-600 rounded-lg transition-all duration-200"
                  >
                    Get Started
                  </a>
                </div>
              </nav>

              {/* Footer */}
              <div className="p-6 border-t border-gray-200">
                <p className="text-xs text-gray-500 text-center">
                  © 2026 ADCET
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </nav>
  );
};
