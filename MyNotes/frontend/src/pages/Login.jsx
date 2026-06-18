import { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEnvelope, faLock, faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [show, setShow] = useState(false);
  const { login } = useAuth();
  const nav = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post('/api/auth/login', form);
      login(data.user, data.token);
      nav('/');
    } catch (err) {
      alert(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen bg-[#1E1B2E] flex items-center justify-center p-4">
      <div className="bg-[#252238] border border-white/10 rounded-2xl p-10 w-full max-w-md shadow-2xl">
        <h1 className="text-2xl font-bold text-[#EDE8FF] mb-1">Sign In</h1>
        <p className="text-sm text-[#7A6FA8] mb-7">
          No account?{' '}
          <span className="text-[#7C5CBF] cursor-pointer" onClick={() => nav('/register')}>
            Register →
          </span>
        </p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="relative">
            <FontAwesomeIcon icon={faEnvelope} className="absolute left-3 top-3.5 text-[#7A6FA8]" />
            <input
              type="email" placeholder="Email"
              className="w-full bg-[#2D2845] border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-sm text-[#EDE8FF] outline-none focus:border-[#7C5CBF]"
              onChange={e => setForm({...form, email: e.target.value})}
            />
          </div>
          <div className="relative">
            <FontAwesomeIcon icon={faLock} className="absolute left-3 top-3.5 text-[#7A6FA8]" />
            <input
              type={show ? 'text' : 'password'} placeholder="Password"
              className="w-full bg-[#2D2845] border border-white/10 rounded-xl pl-9 pr-10 py-2.5 text-sm text-[#EDE8FF] outline-none focus:border-[#7C5CBF]"
              onChange={e => setForm({...form, password: e.target.value})}
            />
            <FontAwesomeIcon
              icon={show ? faEyeSlash : faEye}
              className="absolute right-3 top-3.5 text-[#7A6FA8] cursor-pointer"
              onClick={() => setShow(!show)}
            />
          </div>
          <button type="submit"
            className="bg-[#7C5CBF] hover:bg-[#6B4CAF] text-white font-semibold py-2.5 rounded-xl transition">
            Sign In →
          </button>
        </form>
      </div>
    </div>
  );
}