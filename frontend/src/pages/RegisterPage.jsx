import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

function RegisterPage() {
  const { register } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    password2: '',
  });

  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.username.trim() || !formData.email.trim() || !formData.password || !formData.password2) {
      setError('All fields are required.');
      return;
    }

    if (formData.password !== formData.password2) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const result = await register(
        formData.username,
        formData.email,
        formData.password,
        formData.password2
      );

      if (result.success) {
        // Redirect to login page upon success
        navigate('/login', {
          state: { message: 'Registration successful! Please log in.' },
        });
      } else {
        setError(result.error || 'Registration failed. Please check details and try again.');
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12 text-left select-none">
      <div className="dynamic-card p-1">
        {theme === 'retro' && (
          <div className="bg-gradient-to-r from-[#000080] to-[#1084d0] px-2 py-0.5 flex justify-between items-center text-white text-[11px] font-bold tracking-tight mb-1 select-none font-sans">
            <span>REGISTER</span>
            <div className="w-3.5 h-3.5 bg-[#c0c0c0] border border-t-white border-l-white border-r-[#808080] border-b-[#808080] flex items-center justify-center text-black text-[9px] font-sans">X</div>
          </div>
        )}
        <div className="dynamic-card-inner p-8 bg-white">
          <div className="text-center mb-8">
            <div className="text-5xl font-black text-black mx-auto select-none font-mono leading-none flex items-center justify-center h-12 w-12 border-4 border-black shadow-[3px_3px_0px_0px_#000] bg-yellow-300">
              ῼ
            </div>
            <h1 className="text-2xl font-black text-black uppercase tracking-tighter mt-3">Create Account</h1>
            <p className="text-gray-505 font-bold uppercase text-[10px] tracking-wider mt-1">Get started with an account today</p>
          </div>

          {error && (
            <div className={`mb-6 p-4 font-semibold text-xs uppercase whitespace-pre-line ${
              theme === 'retro' ? 'border-2 border-red-600 bg-white text-red-650 font-mono' : 'border-4 border-black bg-white text-black'
            }`}>
              <span className="font-black">Error:</span> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Username */}
            <div>
              <label htmlFor="username" className="block text-xs font-black text-black uppercase tracking-wider mb-2 font-sans">
                Username <span className="text-red-600 font-sans">*</span>
              </label>
              <input
                type="text"
                id="username"
                name="username"
                required
                value={formData.username}
                onChange={handleChange}
                placeholder="e.g. rahul123"
                className="w-full dynamic-input uppercase text-sm"
              />
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-xs font-black text-black uppercase tracking-wider mb-2 font-sans">
                Email Address <span className="text-red-600 font-sans">*</span>
              </label>
              <input
                type="email"
                id="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="e.g. rahul@example.com"
                className="w-full dynamic-input uppercase text-sm"
              />
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-xs font-black text-black uppercase tracking-wider mb-2 font-sans">
                Password <span className="text-red-600 font-sans">*</span>
              </label>
              <div className="relative flex items-center">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Min 8 characters"
                  className="w-full dynamic-input text-sm pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className={`absolute right-2 px-2 py-1 flex items-center justify-center cursor-pointer transition-all ${
                    theme === 'retro'
                      ? 'bg-[#c0c0c0] text-black text-[10px] uppercase font-bold border border-t-white border-l-white border-r-[#808080] border-b-[#808080] active:border-t-[#808080] active:border-l-[#808080] active:border-r-white active:border-b-white active:translate-x-[0.5px] active:translate-y-[0.5px] font-sans'
                      : 'text-black hover:bg-black hover:text-white border-2 border-black bg-white p-1'
                  }`}
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                    </svg>
                  ) : (
                    <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label htmlFor="password2" className="block text-xs font-black text-black uppercase tracking-wider mb-2 font-sans">
                Confirm Password <span className="text-red-600 font-sans">*</span>
              </label>
              <div className="relative flex items-center">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  id="password2"
                  name="password2"
                  required
                  value={formData.password2}
                  onChange={handleChange}
                  placeholder="Retype password"
                  className="w-full dynamic-input text-sm pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className={`absolute right-2 px-2 py-1 flex items-center justify-center cursor-pointer transition-all ${
                    theme === 'retro'
                      ? 'bg-[#c0c0c0] text-black text-[10px] uppercase font-bold border border-t-white border-l-white border-r-[#808080] border-b-[#808080] active:border-t-[#808080] active:border-l-[#808080] active:border-r-white active:border-b-white active:translate-x-[0.5px] active:translate-y-[0.5px] font-sans'
                      : 'text-black hover:bg-black hover:text-white border-2 border-black bg-white p-1'
                  }`}
                  title={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                >
                  {showConfirmPassword ? (
                    <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                    </svg>
                  ) : (
                    <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Register Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full dynamic-btn-primary py-3.5 text-sm mt-6 font-bold"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <div className="mt-6">
            {theme === 'retro' ? (
              <div className="hr-groove mb-6" />
            ) : (
              <div className="border-t-2 border-black mb-6" />
            )}
            <div className={`text-center text-xs font-bold uppercase tracking-wider text-gray-500 ${
              theme === 'retro' ? 'font-sans' : ''
            }`}>
              Already have an account?{' '}
              <Link to="/login" className={`px-1 py-0.5 font-bold ${
                theme === 'retro'
                  ? 'retro-link font-sans'
                  : 'text-black font-black underline hover:bg-black hover:text-white transition-all'
              }`}>
                Login Here
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;
