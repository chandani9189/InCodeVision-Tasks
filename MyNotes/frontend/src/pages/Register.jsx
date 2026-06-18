import { useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUser, faEnvelope, faLock, faEye, faEyeSlash,
} from "@fortawesome/free-solid-svg-icons";

const AVATARS = ["🧑", "👩", "🧔", "👱", "🧕", "👨‍💻", "👩‍💻", "🦸", "🧙", "🐱"];

export default function Register() {
  const [form, setForm]     = useState({ firstName: "", lastName: "", email: "", password: "", confirmPassword: "" });
  const [avatar, setAvatar] = useState(0);
  const [showPw, setShowPw] = useState(false);
  const [showCp, setShowCp] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const nav = useNavigate();

  const validate = () => {
    const e = {};
    if (!form.firstName.trim())            e.firstName = "First name is required";
    if (!form.email || !/\S+@\S+\.\S+/.test(form.email)) e.email = "Enter a valid email";
    if (!form.password || form.password.length < 6)       e.password = "Min 6 characters";
    if (form.password !== form.confirmPassword)            e.confirmPassword = "Passwords do not match";
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      const { data } = await axios.post("/api/auth/register", {
        firstName: form.firstName,
        lastName:  form.lastName,
        email:     form.email,
        password:  form.password,
        avatar:    AVATARS[avatar],
      });
      login(data.user, data.token);
      nav("/");
    } catch (err) {
      setErrors({ api: err.response?.data?.message || "Registration failed" });
    } finally {
      setLoading(false);
    }
  };

  const inp = "w-full bg-[#2D2845] border border-white/10 rounded-xl py-2.5 text-sm text-[#EDE8FF] outline-none focus:border-[#7C5CBF] placeholder-[#7A6FA8]";

  return (
    <div className="min-h-screen bg-[#1E1B2E] flex items-center justify-center p-4">
      <div className="bg-[#252238] border border-white/10 rounded-2xl p-10 w-full max-w-md shadow-2xl">

        {/* Logo */}
        <div className="text-center mb-6">
          <div className="text-3xl mb-1">📓</div>
          <h1 className="text-xl font-bold text-[#EDE8FF]">My<span className="text-[#7C5CBF]">Notes</span></h1>
        </div>

        <h2 className="text-xl font-bold text-[#EDE8FF] mb-1">Create Account</h2>
        <p className="text-sm text-[#7A6FA8] mb-6">
          Already have an account?{" "}
          <span className="text-[#7C5CBF] cursor-pointer hover:underline" onClick={() => nav("/login")}>
            Sign in →
          </span>
        </p>

        {/* API Error */}
        {errors.api && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded-xl px-4 py-2.5 mb-4">
            {errors.api}
          </div>
        )}

        {/* Avatar Picker */}
        <div className="mb-5">
          <p className="text-xs text-[#7A6FA8] font-medium mb-2">Choose your avatar</p>
          <div className="flex gap-2 flex-wrap">
            {AVATARS.map((a, i) => (
              <button key={i} type="button" onClick={() => setAvatar(i)}
                className={`w-9 h-9 rounded-full text-lg flex items-center justify-center border-2 transition-all
                  ${avatar === i ? "border-[#7C5CBF] bg-[#7C5CBF]/20 scale-110" : "border-transparent bg-[#2D2845]"}`}>
                {a}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">

          {/* Name Row */}
          <div className="flex gap-3">
            <div className="flex-1">
              <div className="relative">
                <FontAwesomeIcon icon={faUser} className="absolute left-3 top-3.5 text-[#7A6FA8] text-xs" />
                <input placeholder="First Name" className={`${inp} pl-8`}
                  value={form.firstName} onChange={e => { setForm({...form, firstName: e.target.value}); setErrors({...errors, firstName: ""}); }} />
              </div>
              {errors.firstName && <p className="text-red-400 text-xs mt-1">{errors.firstName}</p>}
            </div>
            <div className="flex-1">
              <div className="relative">
                <FontAwesomeIcon icon={faUser} className="absolute left-3 top-3.5 text-[#7A6FA8] text-xs" />
                <input placeholder="Last Name" className={`${inp} pl-8`}
                  value={form.lastName} onChange={e => setForm({...form, lastName: e.target.value})} />
              </div>
            </div>
          </div>

          {/* Email */}
          <div>
            <div className="relative">
              <FontAwesomeIcon icon={faEnvelope} className="absolute left-3 top-3.5 text-[#7A6FA8] text-xs" />
              <input type="email" placeholder="Email address" className={`${inp} pl-8`}
                value={form.email} onChange={e => { setForm({...form, email: e.target.value}); setErrors({...errors, email: ""}); }} />
            </div>
            {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
          </div>

          {/* Password */}
          <div>
            <div className="relative">
              <FontAwesomeIcon icon={faLock} className="absolute left-3 top-3.5 text-[#7A6FA8] text-xs" />
              <input type={showPw ? "text" : "password"} placeholder="Password (min 6 chars)" className={`${inp} pl-8 pr-10`}
                value={form.password} onChange={e => { setForm({...form, password: e.target.value}); setErrors({...errors, password: ""}); }} />
              <FontAwesomeIcon icon={showPw ? faEyeSlash : faEye}
                className="absolute right-3 top-3.5 text-[#7A6FA8] cursor-pointer hover:text-[#EDE8FF]"
                onClick={() => setShowPw(!showPw)} />
            </div>
            {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password}</p>}
          </div>

          {/* Confirm Password */}
          <div>
            <div className="relative">
              <FontAwesomeIcon icon={faLock} className="absolute left-3 top-3.5 text-[#7A6FA8] text-xs" />
              <input type={showCp ? "text" : "password"} placeholder="Confirm password" className={`${inp} pl-8 pr-10`}
                value={form.confirmPassword} onChange={e => { setForm({...form, confirmPassword: e.target.value}); setErrors({...errors, confirmPassword: ""}); }} />
              <FontAwesomeIcon icon={showCp ? faEyeSlash : faEye}
                className="absolute right-3 top-3.5 text-[#7A6FA8] cursor-pointer hover:text-[#EDE8FF]"
                onClick={() => setShowCp(!showCp)} />
            </div>
            {errors.confirmPassword && <p className="text-red-400 text-xs mt-1">{errors.confirmPassword}</p>}
          </div>

          <button type="submit" disabled={loading}
            className="bg-[#7C5CBF] hover:bg-[#6B4CAF] disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl transition mt-1">
            {loading ? "Creating account..." : "Create Account 🚀"}
          </button>
        </form>
      </div>
    </div>
  );
}