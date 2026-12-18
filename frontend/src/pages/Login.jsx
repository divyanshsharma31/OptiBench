import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { authAPI, getApiErrorMessage } from '../lib/api'
import logoImg from '../assets/optibench-circle.png'

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [isForgotPasswordMode, setIsForgotPasswordMode] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)

  useEffect(() => {
    const savedEmail = localStorage.getItem('rememberedEmail')
    const savedPassword = localStorage.getItem('rememberedPassword')
    if (savedEmail && savedPassword) {
      setEmail(savedEmail)
      setPassword(savedPassword)
      setRememberMe(true)
    }
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      let response;
      if (isForgotPasswordMode) {
        response = await authAPI.forgotPassword(email, password)
      } else {
        response = await authAPI.login(email, password)
      }
      
      if (rememberMe) {
        localStorage.setItem('rememberedEmail', email)
        localStorage.setItem('rememberedPassword', password)
      } else {
        localStorage.removeItem('rememberedEmail')
        localStorage.removeItem('rememberedPassword')
      }

      localStorage.setItem('token', response.data.token)
      localStorage.setItem('user', JSON.stringify({
        email: response.data.email,
        role: response.data.role,
        mustChangePassword: response.data.mustChangePassword || false,
        employeeId: response.data.employeeId || null,
      }))
      navigate('/')
    } catch (err) {
      setError(getApiErrorMessage(err, 'Invalid credentials. Please try again.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-200 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 w-full max-w-md transition-colors duration-200">
        <div className="text-center mb-8">
          <img src={logoImg} alt="OptiBench Logo" className="h-16 mx-auto mb-4 object-contain" />
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            {isForgotPasswordMode ? 'Reset Password' : 'Welcome to OptiBench'}
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            {isForgotPasswordMode ? 'Enter a new password for your account' : 'Smart Workforce Intelligence'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors"
              placeholder="Enter your email"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              {isForgotPasswordMode ? 'New Password' : 'Password'}
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors"
              placeholder={isForgotPasswordMode ? "Enter new password" : "Enter your password"}
              required
            />
          </div>

          {!isForgotPasswordMode && (
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 dark:border-gray-600 rounded dark:bg-gray-700"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-900 dark:text-gray-300">
                  Remember me
                </label>
              </div>
            </div>
          )}

          {error && (
            <div className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 px-4 py-3 rounded-lg text-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <span>{error}</span>
              {!isForgotPasswordMode && (
                <button
                  type="button"
                  onClick={() => {
                    setIsForgotPasswordMode(true);
                    setError('');
                    setPassword('');
                  }}
                  className="text-primary-600 dark:text-primary-400 font-medium hover:text-primary-700 dark:hover:text-primary-300 whitespace-nowrap"
                >
                  Forgot Password?
                </button>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary-600 text-white py-3 rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Please wait...' : (isForgotPasswordMode ? 'Reset Password & Login' : 'Sign In')}
          </button>
          
          {isForgotPasswordMode && (
            <button
              type="button"
              onClick={() => {
                setIsForgotPasswordMode(false);
                setError('');
                setPassword('');
              }}
              className="w-full bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 py-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
            >
              Back to Sign In
            </button>
          )}
        </form>
      </div>
    </div>
  )
}
