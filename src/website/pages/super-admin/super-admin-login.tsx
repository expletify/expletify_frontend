import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { Mail, Lock, LogIn, Loader2, ShieldAlert } from 'lucide-react';
import { schoolFormService } from '../../../services/school-form.service';
import { PoweredBy } from '../school-form/student-admission';

const InputField = ({
    icon: Icon,
    type,
    placeholder,
    value,
    onChange,
    name,
    required = true
}: {
    icon: any,
    type: string,
    placeholder: string,
    value: string,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void,
    name: string,
    required?: boolean
}) => (
    <div className="relative group">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-violet-500 transition-colors">
            <Icon size={18} />
        </div>
        <input
            type={type}
            name={name}
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            required={required}
            className="w-full bg-slate-800/50 border border-slate-700/60 rounded-xl pl-12 pr-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 transition-all font-medium text-slate-200 placeholder:text-slate-500"
        />
    </div>
);

export default function SuperAdminLogin() {
    const [credentials, setCredentials] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setCredentials(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await schoolFormService.superAdminLogin(credentials);
            localStorage.setItem('super_admin_token', response.token);
            toast.success('Super Admin login successful!');
            navigate('/super-admin/dashboard');
        } catch (error: any) {
            toast.error(error?.response?.data?.message || 'Login failed. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-full bg-[#0b0f19] flex items-center justify-center p-4">
            <div className="w-full max-w-[440px]">
                {/* Logo & Header */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-600 text-white mb-6 shadow-xl shadow-violet-950/30 ring-4 ring-slate-900">
                        <ShieldAlert size={32} />
                    </div>
                    <h1 className="text-3xl font-bold text-slate-100 tracking-tight mb-2">Super Admin</h1>
                    <p className="text-slate-400 font-medium">Platform Management Dashboard Portal</p>
                </div>

                {/* Login Card */}
                <div className="bg-slate-900 border border-slate-800 rounded-[24px] shadow-2xl p-8 sm:p-10 relative overflow-hidden">
                    {/* Background glow decoration */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

                    <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
                        <div className="space-y-4">
                            <InputField
                                icon={Mail}
                                type="email"
                                name="email"
                                placeholder="Super Admin Email"
                                value={credentials.email}
                                onChange={handleChange}
                            />
                            <InputField
                                icon={Lock}
                                type="password"
                                name="password"
                                placeholder="Password"
                                value={credentials.password}
                                onChange={handleChange}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 disabled:from-violet-800 disabled:to-indigo-800 text-white font-bold py-4 rounded-xl shadow-lg shadow-violet-900/30 transition-all flex items-center justify-center gap-2 group active:scale-[0.98]"
                        >
                            {loading ? (
                                <Loader2 className="animate-spin" size={20} />
                            ) : (
                                <>
                                    <span>Sign In</span>
                                    <LogIn size={18} className="group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-8 pt-8 border-t border-slate-800/80 text-center relative z-10">
                        <p className="text-xs text-slate-500 font-medium tracking-wide uppercase">
                            Secure Terminal • Unauthorized access prohibited
                        </p>
                    </div>
                </div>

                <div className="mt-8 text-slate-500">
                    <PoweredBy />
                </div>
            </div>
        </div>
    );
}

export const SuperAdminLoginPage = SuperAdminLogin;
