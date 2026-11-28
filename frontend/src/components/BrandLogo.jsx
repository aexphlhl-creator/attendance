import { useContext } from 'react';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import { ThemeContext } from '../context/ThemeContext';

/**
 * Robusta Brand Logo Component
 * Incorporates Robusta Technology & Training Center official branding.
 */
const BrandLogo = ({
  variant = 'full', // 'full' | 'mark'
  size = 'md', // 'sm' | 'md' | 'lg'
  theme = 'auto', // 'auto' | 'dark' | 'light'
  clickable = true,
  className = '',
}) => {
  const navigate = useNavigate();
  const themeCtx = useContext(ThemeContext);
  const isDarkMode = theme === 'dark' ? true : theme === 'light' ? false : (themeCtx?.isDarkMode ?? false);

  const sizeConfig = {
    sm: { height: 'h-7', text: 'text-base', gap: 'gap-2' },
    md: { height: 'h-9', text: 'text-lg', gap: 'gap-2.5' },
    lg: { height: 'h-11', text: 'text-2xl', gap: 'gap-3' },
  };

  const currentSize = sizeConfig[size] || sizeConfig.md;

  const handleClick = () => {
    if (clickable) {
      navigate('/');
    }
  };

  return (
    <div
      onClick={handleClick}
      className={`inline-flex items-center select-none ${currentSize.gap} ${
        clickable ? 'cursor-pointer' : ''
      } ${
        isDarkMode
          ? 'bg-white/95 px-2.5 py-1 rounded-md shadow-xs'
          : ''
      } ${className}`}
    >
      {/* Official Robusta Logo */}
      <img
        src="/robusta-logo.png"
        alt="Robusta Technology & Training Center"
        className={`${currentSize.height} w-auto object-contain shrink-0`}
      />
    </div>
  );
};

BrandLogo.propTypes = {
  variant: PropTypes.oneOf(['full', 'mark']),
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  theme: PropTypes.oneOf(['auto', 'dark', 'light']),
  clickable: PropTypes.bool,
  className: PropTypes.string,
};

export default BrandLogo;
