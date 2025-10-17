import { useState } from 'react';
import { motion } from 'framer-motion';
import { authService } from '../api/auth';

const ForgotPasswordModal = ({ isOpen, onClose }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const res = await authService.requestPasswordReset(email);
      setMessage(res.message || 'Check your email for reset instructions.');
    } catch (err) {
      setMessage('Error processing request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <motion.div initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="modal">
        <div className="modal-header">
          <h3 className="modal-title">Reset Password</h3>
          <button onClick={onClose} className="modal-close" aria-label="Close">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        <p className="modal-desc">Enter your email to receive a password reset link.</p>
        {message && <div className="alert-success">{message}</div>}
        <form onSubmit={handleSubmit}>
          <label htmlFor="reset-email" className="sr-only">Email address</label>
          <input
            id="reset-email"
            type="email"
            required
            placeholder="Email address"
            className="input-base input-block"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <div className="modal-actions">
            <button type="button" onClick={onClose} className="btn-soft">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary">{loading ? 'Sending…' : 'Send Reset Link'}</button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default ForgotPasswordModal;