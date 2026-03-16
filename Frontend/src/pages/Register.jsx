import { useState } from 'react'
import { Link, useNavigate, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const { user, register } = useAuth()
  const navigate           = useNavigate()
  const [form, setForm]     = useState({
    name: '', email: '', password: '', password_confirmation: ''
  })
  const [errors, setErrors]   = useState({})
  const [loading, setLoading] = useState(false)

  // ✅ SECURITY: Already logged-in user কে redirect করো
  if (user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />
  }

  const handleChange = (e) =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})
    setLoading(true)
    try {
      await register(form)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      if (err.response?.data?.errors) {
        setErrors(err.response.data.errors)
      } else {
        setErrors({ general: err.response?.data?.message || 'Registration failed' })
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container d-flex justify-content-center align-items-center"
      style={{ minHeight: '80vh' }}>
      <div className="card shadow border-0" style={{ width: '100%', maxWidth: '440px' }}>
        <div className="card-body p-4">
          <h4 className="text-center fw-bold mb-4">Create Account</h4>

          {errors.general && <div className="alert alert-danger py-2">{errors.general}</div>}

          <form onSubmit={handleSubmit}>
            {[
              ['name',                 'Full Name',        'text'],
              ['email',                'Email Address',    'email'],
              ['password',             'Password',         'password'],
              ['password_confirmation','Confirm Password', 'password'],
            ].map(([name, label, type]) => (
              <div className="mb-3" key={name}>
                <label className="form-label">{label}</label>
                <input
                  type={type} name={name} className={`form-control ${errors[name] ? 'is-invalid' : ''}`}
                  value={form[name]} onChange={handleChange} required
                />
                {errors[name] && <div className="invalid-feedback">{errors[name][0]}</div>}
              </div>
            ))}
            <button type="submit" className="btn btn-primary w-100 mt-2" disabled={loading}>
              {loading ? <span className="spinner-border spinner-border-sm me-2" /> : null}
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center mt-3 mb-0">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}