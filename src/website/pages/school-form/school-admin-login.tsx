import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { LucideIcon, Mail, Lock, LogIn, Loader2, School } from 'lucide-react';
import { schoolFormService } from '../../../services/school-form.service';
import { PoweredBy } from './student-admission';

const InputField = ({
    icon: Icon,
    type,
    placeholder,
    value,
    onChange,
    name,
    required = true
}: {
    icon: LucideIcon,
    type: string,
    placeholder: string,
    value: string,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void,
    name: string,
    required?: boolean
}) => (
    <div className="relative group">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors">
            <Icon size={18} />
        </div>
        <input
            type={type}
            name={name}
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            required={required}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-12 pr-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all font-medium text-slate-700 placeholder:text-slate-400"
        />
    </div>
);

export default function SchoolAdminLogin() {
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
            const response = await schoolFormService.adminLogin(credentials);
            localStorage.setItem('school_admin_token', response.token);
            toast.success('Login successful!');
            navigate(`/school/${response.schoolId}/admin/dashboard`);
        } catch (error: any) {
            toast.error(error?.response?.data?.message || 'Login failed. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-full bg-[#f8fafc] flex items-center justify-center p-4">
            <div className="w-full max-w-[440px]">
                {/* Logo & Header */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-600 text-white mb-6 shadow-xl shadow-indigo-200 ring-4 ring-white">
                        <School size={32} />
                    </div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight mb-2">School Portal</h1>
                    <p className="text-slate-500 font-medium">Administrator login to access dashboard</p>
                </div>

                {/* Login Card */}
                <div className="bg-white rounded-[24px] shadow-sm border border-slate-100 p-8 sm:p-10">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-4">
                            <InputField
                                icon={Mail}
                                type="email"
                                name="email"
                                placeholder="Admin Email"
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
                            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-200 transition-all flex items-center justify-center gap-2 group active:scale-[0.98]"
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

                    <div className="mt-8 pt-8 border-t border-slate-50 text-center">
                        <p className="text-sm text-slate-500 font-medium">
                            Authorized personnel only. Secure access monitored.
                        </p>
                    </div>
                </div>

                <PoweredBy />
            </div>
        </div>
    );
}

export const SchoolAdminLoginPage = SchoolAdminLogin;
