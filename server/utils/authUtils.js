export const generateOtp = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export const isStrongPassword = (password) => {
  if (!password || password.length < 8) return false;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);
  return hasUpper && hasLower && hasNumber && hasSymbol;
};

export const sanitizeInput = (value) => {
  if (typeof value !== 'string') return '';
  return value.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
};

export const isOtpExpired = (otpExpiry) => {
  if (!otpExpiry) return true;
  return new Date(otpExpiry).getTime() < Date.now();
};
