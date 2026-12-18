import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import {
    LayoutDashboard,
    School,
    FileCode,
    Settings,
    LogOut,
    Plus,
    Search,
    Edit2,
    Trash2,
    Users,
    UserCheck,
    Calendar,
    FileText,
    ExternalLink,
    ChevronRight,
    Loader2,
    X,
    Eye,
    Globe,
    Check,
    Mail,
    Phone,
    Shield,
    Languages,
    Database,
    Code,
    RefreshCw
} from 'lucide-react';
import { schoolFormService, SchoolDetails, SchoolWithCounts, SchoolAdmin, CertificateTemplate, CertificateField, DashboardStats, AdmissionPayload } from '../../../services/school-form.service';

export default function SuperAdminDashboard() {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<'overview' | 'schools' | 'templates' | 'settings'>('overview');
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [loadingStats, setLoadingStats] = useState(false);

    // Schools State
    const [schools, setSchools] = useState<SchoolWithCounts[]>([]);
    const [loadingSchools, setLoadingSchools] = useState(false);
    const [selectedSchool, setSelectedSchool] = useState<SchoolWithCounts | null>(null);
    const [schoolSearch, setSchoolSearch] = useState('');
    const [showSchoolModal, setShowSchoolModal] = useState(false);
    const [editingSchool, setEditingSchool] = useState<SchoolDetails | null>(null);

    // School Details Sub-View
    const [schoolAdmins, setSchoolAdmins] = useState<SchoolAdmin[]>([]);
    const [loadingAdmins, setLoadingAdmins] = useState(false);
    const [showAdminModal, setShowAdminModal] = useState(false);
    const [newAdmin, setNewAdmin] = useState({ name: '', email: '', password: '' });

    const [schoolStudents, setSchoolStudents] = useState<AdmissionPayload[]>([]);
    const [studentTotal, setStudentTotal] = useState(0);
    const [studentPage, setStudentPage] = useState(1);
    const [studentSearch, setStudentSearch] = useState('');
    const [loadingStudents, setLoadingStudents] = useState(false);

    // Templates State
    const [templates, setTemplates] = useState<CertificateTemplate[]>([]);
    const [loadingTemplates, setLoadingTemplates] = useState(false);
    const [showTemplateModal, setShowTemplateModal] = useState(false);
    const [editingTemplate, setEditingTemplate] = useState<CertificateTemplate | null>(null);
    const [showPreviewModal, setShowPreviewModal] = useState(false);
    const [previewHtml, setPreviewHtml] = useState('');
    const [loadingPreview, setLoadingPreview] = useState(false);

    // Template Fields State
    const [showFieldModal, setShowFieldModal] = useState(false);
    const [editingField, setEditingField] = useState<CertificateField | null>(null);
    const [newField, setNewField] = useState({
        field_key: '',
        field_label: '',
        field_type: 'text' as any,
        is_required: false,
        field_options: '',
        is_bilingual: 'N'
    });

    // Form fields for School
    const [schoolForm, setSchoolForm] = useState<Partial<SchoolDetails>>({
        name: '',
        school_code: '',
        trust_name: '',
        address: '',
        contact_number: '',
        school_email: '',
        school_language: 'english',
        cbsc_affiliation_number: '',
        udise_number: '',
        registration_number: '',
        principle_name: '',
        school_code_org: '',
        other_details: ''
    });

    // Form fields for Template
    const [templateForm, setTemplateForm] = useState<Partial<CertificateTemplate>>({
        template_name: '',
        template_type: 'bonafide',
        html_content: '',
        page_size: 'A4',
        is_active: true
    });

    // Recent Admissions (Dashboard Home)
    const [recentAdmissions, setRecentAdmissions] = useState<any[]>([]);
    const [loadingRecent, setLoadingRecent] = useState(false);

    // Check Auth
    useEffect(() => {
        const token = localStorage.getItem('super_admin_token');
        if (!token) {
            navigate('/super-admin/sign-in');
        }
    }, [navigate]);

    // Load initial stats & recent admissions
    const fetchData = async () => {
        setLoadingStats(true);
        setLoadingRecent(true);
        try {
            const [statsRes, recentRes] = await Promise.all([
                schoolFormService.getSuperAdminStats(),
                schoolFormService.getRecentAdmissions()
            ]);
            setStats(statsRes);
            setRecentAdmissions(recentRes);
        } catch (err) {
            toast.error('Failed to load dashboard data.');
        } finally {
            setLoadingStats(false);
            setLoadingRecent(false);
        }
    };

    useEffect(() => {
        if (activeTab === 'overview') {
            fetchData();
        } else if (activeTab === 'schools') {
            fetchSchools();
        }
    }, [activeTab]);

    // Fetch Schools
    const fetchSchools = async () => {
        setLoadingSchools(true);
        try {
            const data = await schoolFormService.getAllSchools();
            setSchools(data);
        } catch (err) {
            toast.error('Failed to load schools list.');
        } finally {
            setLoadingSchools(false);
        }
    };

    // Load School Admins & Students when School is selected
    useEffect(() => {
        if (selectedSchool) {
            fetchSchoolAdmins(selectedSchool.id);
            fetchSchoolStudents(selectedSchool.id, 1, studentSearch);
            fetchSchoolTemplates(selectedSchool.id);
        }
    }, [selectedSchool]);

    const fetchSchoolAdmins = async (schoolId: string) => {
        setLoadingAdmins(true);
        try {
            const data = await schoolFormService.getSchoolAdmins(schoolId);
            setSchoolAdmins(data);
        } catch (err) {
            toast.error('Failed to load school admins.');
        } finally {
            setLoadingAdmins(false);
        }
    };

    const fetchSchoolStudents = async (schoolId: string, page = 1, search = '') => {
        setLoadingStudents(true);
        try {
            const res = await schoolFormService.getSchoolStudentsWithPagination(schoolId, page, 8, search);
            setSchoolStudents(res.students);
            setStudentTotal(res.total);
            setStudentPage(res.page);
        } catch (err) {
            toast.error('Failed to load school students.');
        } finally {
            setLoadingStudents(false);
        }
    };

    const fetchSchoolTemplates = async (schoolId: string) => {
        setLoadingTemplates(true);
        try {
            const data = await schoolFormService.getSchoolTemplates(schoolId);
            setTemplates(data);
        } catch (err) {
            toast.error('Failed to load templates.');
        } finally {
            setLoadingTemplates(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('super_admin_token');
        toast.success('Logged out successfully.');
        navigate('/super-admin/sign-in');
    };

    // ──────────────────────── SCHOOLS ACTIONS ────────────────────────

    const handleOpenSchoolModal = (school: SchoolWithCounts | null = null) => {
        if (school) {
            setEditingSchool(school);
            setSchoolForm({
                name: school.name,
                school_code: school.school_code || '',
                trust_name: school.trust_name || '',
                address: school.address || '',
                contact_number: school.contact_number || '',
                school_email: school.school_email || '',
                school_language: school.school_language || 'english',
                cbsc_affiliation_number: school.cbsc_affiliation_number || '',
                udise_number: school.udise_number || '',
                registration_number: school.registration_number || '',
                principle_name: school.principle_name || '',
                school_code_org: school.school_code_org || '',
                other_details: school.other_details || ''
            });
        } else {
            setEditingSchool(null);
            setSchoolForm({
                name: '',
                school_code: '',
                trust_name: '',
                address: '',
                contact_number: '',
                school_email: '',
                school_language: 'english',
                cbsc_affiliation_number: '',
                udise_number: '',
                registration_number: '',
                principle_name: '',
                school_code_org: '',
                other_details: ''
            });
        }
        setShowSchoolModal(true);
    };

    const handleSaveSchool = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingSchool) {
                await schoolFormService.updateSchool(editingSchool.id, schoolForm);
                toast.success('School updated successfully.');
            } else {
                await schoolFormService.createSchool(schoolForm);
                toast.success('School created successfully.');
            }
            setShowSchoolModal(false);
            fetchSchools();
            // Refresh detail view if editing selected school
            if (selectedSchool && editingSchool && selectedSchool.id === editingSchool.id) {
                const updated = await schoolFormService.getSchoolById(selectedSchool.id);
                setSelectedSchool({ ...selectedSchool, ...updated });
            }
        } catch (err) {
            toast.error('Failed to save school details.');
        }
    };

    const handleDeleteSchool = async (schoolId: string) => {
        if (window.confirm('Are you sure you want to delete this school? This action is permanent.')) {
            try {
                await schoolFormService.deleteSchool(schoolId);
                toast.success('School deleted successfully.');
                if (selectedSchool?.id === schoolId) {
                    setSelectedSchool(null);
                }
                fetchSchools();
            } catch (err) {
                toast.error('Failed to delete school.');
            }
        }
    };

    // ──────────────────────── ADMIN ASSOCIATIONS ────────────────────────

    const handleAddAdmin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedSchool) return;
        try {
            await schoolFormService.createSchoolAdmin(selectedSchool.id, newAdmin);
            toast.success('Admin added successfully.');
            setNewAdmin({ name: '', email: '', password: '' });
            setShowAdminModal(false);
            fetchSchoolAdmins(selectedSchool.id);
        } catch (err: any) {
            toast.error(err?.response?.data?.message || 'Failed to add school admin.');
        }
    };

    const handleDeleteAdmin = async (adminId: string) => {
        if (!selectedSchool) return;
        if (window.confirm('Are you sure you want to remove this admin?')) {
            try {
                await schoolFormService.deleteSchoolAdmin(selectedSchool.id, adminId);
                toast.success('Admin removed successfully.');
                fetchSchoolAdmins(selectedSchool.id);
            } catch (err) {
                toast.error('Failed to remove admin.');
            }
        }
    };

    // ──────────────────────── TEMPLATES ACTIONS ────────────────────────

    const handleOpenTemplateModal = (template: CertificateTemplate | null = null) => {
        if (template) {
            setEditingTemplate(template);
            setTemplateForm({
                template_name: template.template_name,
                template_type: template.template_type,
                html_content: template.html_content,
                page_size: template.page_size,
                margin: template.margin || '10mm',
                is_active: template.is_active
            });
        } else {
            setEditingTemplate(null);
            setTemplateForm({
                template_name: '',
                template_type: 'bonafide',
                html_content: `<!DOCTYPE html>
<html>
<head>
<style>
  body { font-family: 'Helvetica Neue', Arial, sans-serif; padding: 20px; }
  .certificate { border: 5px double #333; padding: 30px; text-align: center; background: #fff; }
  .header { font-size: 24px; font-weight: bold; color: #1e3a8a; }
  .content { font-size: 16px; margin: 40px 0; line-height: 1.6; }
  .placeholder { font-weight: bold; color: #111827; border-bottom: 1px dotted #374151; }
  .footer { display: flex; justify-content: space-between; margin-top: 60px; font-size: 14px; }
</style>
</head>
<body>
  <div class="certificate">
    <div class="header">BONAFIDE CERTIFICATE</div>
    <div class="content">
      This is to certify that <span class="placeholder">{{full_name}}</span>, 
      studying in standard <span class="placeholder">{{current_standard}}</span>, 
      is a bonafide student of this school.
    </div>
    <div class="footer">
      <div>Date: {{current_date}}</div>
      <div>Principal Signature</div>
    </div>
  </div>
</body>
</html>`,
                page_size: 'A4',
                margin: '10mm',
                is_active: true
            });
        }
        setShowTemplateModal(true);
    };

    const handleSaveTemplate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedSchool) return;
        try {
            if (editingTemplate) {
                await schoolFormService.updateTemplate(editingTemplate.id, templateForm);
                toast.success('Template updated successfully.');
            } else {
                await schoolFormService.createTemplate(selectedSchool.id, templateForm);
                toast.success('Template created successfully.');
            }
            setShowTemplateModal(false);
            fetchSchoolTemplates(selectedSchool.id);
        } catch (err) {
            toast.error('Failed to save template details.');
        }
    };

    const handleDeleteTemplate = async (templateId: string) => {
        if (!selectedSchool) return;
        if (window.confirm('Are you sure you want to delete this template? All configured fields will be lost.')) {
            try {
                await schoolFormService.deleteTemplate(templateId);
                toast.success('Template deleted successfully.');
                fetchSchoolTemplates(selectedSchool.id);
            } catch (err) {
                toast.error('Failed to delete template.');
            }
        }
    };

    const handlePreviewTemplate = async (template: CertificateTemplate) => {
        setLoadingPreview(true);
        setShowPreviewModal(true);
        try {
            // Fetch template details with fields
            const fullTemplate = await schoolFormService.updateTemplate(template.id, {});
            let html = fullTemplate.html_content;

            // Simple sample data substitution for preview
            const sampleData: Record<string, string> = {
                full_name: 'Rahul Sanjay Patil',
                dob: '15/08/2012',
                current_standard: 'VIII (Eighth)',
                current_roll_number: '24',
                grn: 'KNS-4839',
                current_date: new Date().toLocaleDateString('en-IN'),
                issue_date: new Date().toLocaleDateString('en-IN')
            };

            // Custom fields substitution
            if (fullTemplate.fields) {
                fullTemplate.fields.forEach((field) => {
                    sampleData[field.field_key] = field.field_type === 'date'
                        ? new Date().toLocaleDateString('en-IN')
                        : `[${field.field_label}]`;
                });
            }

            Object.entries(sampleData).forEach(([key, val]) => {
                const regex = new RegExp(`{{\\s*${key}\\s*}}`, 'g');
                html = html.replace(regex, val);
            });

            // Make template-endpoint request or fetch direct PDF preview via backend
            const response = await fetch(`${import.meta.env.VITE_REACT_APP_BASE_URL}school-forms/render-puppeteer-pdf`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('super_admin_token')}`
                },
                body: JSON.stringify({
                    html: html,
                    pageSize: fullTemplate.page_size
                })
            });

            if (!response.ok) throw new Error('Render failed');
            const blob = await response.blob();
            const url = URL.createObjectURL(blob);
            setPreviewHtml(url);
        } catch (err) {
            toast.error('Failed to render PDF preview.');
            setShowPreviewModal(false);
        } finally {
            setLoadingPreview(false);
        }
    };

    // ──────────────────────── TEMPLATE FIELDS CRUD ────────────────────────

    const handleOpenFieldModal = (field: CertificateField | null = null) => {
        if (field) {
            setEditingField(field);
            setNewField({
                field_key: field.field_key,
                field_label: field.field_label,
                field_type: field.field_type,
                is_required: field.is_required,
                field_options: field.field_options || '',
                is_bilingual: field.is_bilingual || 'N'
            });
        } else {
            setEditingField(null);
            setNewField({
                field_key: '',
                field_label: '',
                field_type: 'text',
                is_required: false,
                field_options: '',
                is_bilingual: 'N'
            });
        }
        setShowFieldModal(true);
    };

    const handleSaveField = async (e: React.FormEvent, templateId: string) => {
        e.preventDefault();
        if (!selectedSchool) return;
        try {
            if (editingField) {
                const updatedField = await schoolFormService.updateTemplateField(templateId, editingField.id, newField);
                setEditingTemplate(prev => prev ? { ...prev, fields: prev.fields?.map(f => f.id === updatedField.id ? updatedField : f) } : null);
                toast.success('Field updated successfully.');
            } else {
                const createdField = await schoolFormService.addTemplateField(templateId, newField);
                setEditingTemplate(prev => prev ? { ...prev, fields: [...(prev.fields || []), createdField] } : null);
                toast.success('Field added successfully.');
            }
            setShowFieldModal(false);
            fetchSchoolTemplates(selectedSchool.id);
        } catch (err) {
            toast.error('Failed to save field.');
        }
    };

    const handleDeleteField = async (templateId: string, fieldId: string) => {
        if (!selectedSchool) return;
        if (window.confirm('Are you sure you want to remove this field?')) {
            try {
                await schoolFormService.deleteTemplateField(templateId, fieldId);
                setEditingTemplate(prev => prev ? { ...prev, fields: prev.fields?.filter(f => f.id !== fieldId) } : null);
                toast.success('Field removed successfully.');
                fetchSchoolTemplates(selectedSchool.id);
            } catch (err) {
                toast.error('Failed to remove field.');
            }
        }
    };

    const handleLivePreview = async () => {
        setLoadingPreview(true);
        setShowPreviewModal(true);
        try {
            let html = templateForm.html_content || '';

            const sampleData: Record<string, string> = {
                full_name: 'Rahul Sanjay Patil',
                dob: '15/08/2012',
                current_standard: 'VIII (Eighth)',
                current_roll_number: '24',
                grn: 'KNS-4839',
                current_date: new Date().toLocaleDateString('en-IN'),
                issue_date: new Date().toLocaleDateString('en-IN')
            };

            if (editingTemplate && editingTemplate.fields) {
                editingTemplate.fields.forEach((field) => {
                    sampleData[field.field_key] = field.field_type === 'date'
                        ? new Date().toLocaleDateString('en-IN')
                        : `[${field.field_label}]`;
                });
            }

            Object.entries(sampleData).forEach(([key, val]) => {
                const regex = new RegExp(`{{\\s*${key}\\s*}}`, 'g');
                html = html.replace(regex, val);
            });

            const response = await fetch(`${import.meta.env.VITE_REACT_APP_BASE_URL}school-forms/render-puppeteer-pdf`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('super_admin_token')}`
                },
                body: JSON.stringify({
                    html: html,
                    pageSize: templateForm.page_size
                })
            });

            if (!response.ok) throw new Error('Render failed');
            const blob = await response.blob();
            const url = URL.createObjectURL(blob);
            setPreviewHtml(url);
        } catch (err) {
            toast.error('Failed to render PDF preview.');
            setShowPreviewModal(false);
        } finally {
            setLoadingPreview(false);
        }
    };

    const insertPlaceholder = (placeholder: string) => {
        const textarea = document.getElementById('htmlContentArea') as HTMLTextAreaElement;
        if (!textarea) return;

        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const text = templateForm.html_content || '';
        const before = text.substring(0, start);
        const after = text.substring(end, text.length);

        setTemplateForm(prev => ({
            ...prev,
            html_content: before + `{{${placeholder}}}` + after
        }));

        setTimeout(() => {
            textarea.focus();
            textarea.setSelectionRange(start + placeholder.length + 4, start + placeholder.length + 4);
        }, 50);
    };

    // Filtered schools helper
    const filteredSchools = schools.filter(s =>
        s.name.toLowerCase().includes(schoolSearch.toLowerCase()) ||
        (s.school_code && s.school_code.toLowerCase().includes(schoolSearch.toLowerCase()))
    );

    return (
        <div className="flex h-screen bg-slate-50 overflow-hidden font-sans text-slate-800">
            {/* ── SIDEBAR ── */}
            <div className="w-64 bg-slate-900 text-slate-300 flex flex-col justify-between shrink-0 shadow-xl border-r border-slate-800">
                <div>
                    {/* Header */}
                    <div className="px-6 py-5 flex items-center gap-3 border-b border-slate-800">
                        <div className="w-9 h-9 rounded-xl bg-violet-600 flex items-center justify-center text-white shadow-lg shadow-violet-700/30">
                            <Shield size={20} />
                        </div>
                        <div>
                            <div className="font-bold text-white leading-tight">Expletify</div>
                            <div className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase">Super Admin Panel</div>
                        </div>
                    </div>

                    {/* Navigation */}
                    <div className="px-4 py-6 space-y-1.5">
                        <button
                            onClick={() => { setActiveTab('overview'); setSelectedSchool(null); }}
                            className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all group ${activeTab === 'overview' ? 'bg-violet-600 text-white shadow-lg shadow-violet-700/20' : 'hover:bg-slate-800/60 hover:text-slate-100'}`}
                        >
                            <LayoutDashboard size={18} className="shrink-0" />
                            <span>Dashboard Overview</span>
                        </button>

                        <button
                            onClick={() => { setActiveTab('schools'); }}
                            className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all group ${activeTab === 'schools' ? 'bg-violet-600 text-white shadow-lg shadow-violet-700/20' : 'hover:bg-slate-800/60 hover:text-slate-100'}`}
                        >
                            <School size={18} className="shrink-0" />
                            <span>Manage Schools</span>
                            {schools.length > 0 && (
                                <span className="ml-auto bg-slate-800 group-hover:bg-slate-700 text-slate-400 text-xs px-2 py-0.5 rounded-full font-medium">
                                    {schools.length}
                                </span>
                            )}
                        </button>

                        <button
                            onClick={() => { setActiveTab('settings'); setSelectedSchool(null); }}
                            className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all group ${activeTab === 'settings' ? 'bg-violet-600 text-white shadow-lg shadow-violet-700/20' : 'hover:bg-slate-800/60 hover:text-slate-100'}`}
                        >
                            <Settings size={18} className="shrink-0" />
                            <span>System Settings</span>
                        </button>
                    </div>
                </div>

                {/* Footer User logout */}
                <div className="p-4 border-t border-slate-800">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold hover:bg-rose-500/10 hover:text-rose-400 text-slate-400 transition-colors"
                    >
                        <LogOut size={18} />
                        <span>Logout System</span>
                    </button>
                </div>
            </div>

            {/* ── MAIN CONTENT AREA ── */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Topbar */}
                <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shadow-sm">
                    <div className="flex items-center gap-2">
                        <span className="text-slate-400 font-medium text-sm">Portal</span>
                        <ChevronRight size={16} className="text-slate-300" />
                        <span className="font-bold text-slate-800 capitalize">{activeTab}</span>
                        {selectedSchool && (
                            <>
                                <ChevronRight size={16} className="text-slate-300" />
                                <span className="font-semibold text-violet-600 bg-violet-50 px-3 py-1 rounded-full text-xs">
                                    {selectedSchool.name}
                                </span>
                            </>
                        )}
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="text-right">
                            <div className="text-sm font-bold text-slate-900">Administrator</div>
                            <div className="text-xs text-slate-500 font-semibold uppercase">Platform Owner</div>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-violet-100 flex items-center justify-center text-violet-700 font-bold shadow-inner border border-violet-200">
                            SA
                        </div>
                    </div>
                </header>

                {/* Tab Pages Wrapper */}
                <main className="flex-1 overflow-y-auto p-8">
                    {/* ───────────────── OVERVIEW TAB ───────────────── */}
                    {activeTab === 'overview' && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-bottom duration-200">
                            {/* Dashboard Heading */}
                            <div className="flex justify-between items-center">
                                <div>
                                    <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Dashboard Overview</h1>
                                    <p className="text-slate-500 font-medium">Real-time statistics and school activity log across all registered entities.</p>
                                </div>
                                <button
                                    onClick={fetchData}
                                    className="flex items-center gap-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-sm font-semibold px-4 py-2.5 rounded-xl shadow-sm transition-all"
                                >
                                    <RefreshCw size={16} className={loadingStats ? 'animate-spin' : ''} />
                                    <span>Sync Data</span>
                                </button>
                            </div>

                            {/* Stat Row */}
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
                                    <div className="absolute right-0 bottom-0 w-24 h-24 bg-violet-500/5 rounded-full blur-xl pointer-events-none" />
                                    <div className="w-12 h-12 rounded-xl bg-violet-50 flex items-center justify-center text-violet-600 mb-4 border border-violet-100">
                                        <School size={22} />
                                    </div>
                                    <div className="text-slate-500 font-bold text-xs uppercase tracking-wider">Registered Schools</div>
                                    <div className="text-3xl font-black text-slate-900 mt-1">
                                        {loadingStats ? <Loader2 className="animate-spin text-slate-300" /> : stats?.totalSchools ?? 0}
                                    </div>
                                </div>

                                <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
                                    <div className="absolute right-0 bottom-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl pointer-events-none" />
                                    <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 mb-4 border border-emerald-100">
                                        <Users size={22} />
                                    </div>
                                    <div className="text-slate-500 font-bold text-xs uppercase tracking-wider">Total Admitted Students</div>
                                    <div className="text-3xl font-black text-slate-900 mt-1">
                                        {loadingStats ? <Loader2 className="animate-spin text-slate-300" /> : stats?.totalStudents ?? 0}
                                    </div>
                                </div>

                                <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
                                    <div className="absolute right-0 bottom-0 w-24 h-24 bg-amber-500/5 rounded-full blur-xl pointer-events-none" />
                                    <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600 mb-4 border border-amber-100">
                                        <Calendar size={22} />
                                    </div>
                                    <div className="text-slate-500 font-bold text-xs uppercase tracking-wider">New Admissions (7d)</div>
                                    <div className="text-3xl font-black text-slate-900 mt-1">
                                        {loadingStats ? <Loader2 className="animate-spin text-slate-300" /> : stats?.recentAdmissions ?? 0}
                                    </div>
                                </div>

                                <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
                                    <div className="absolute right-0 bottom-0 w-24 h-24 bg-rose-500/5 rounded-full blur-xl pointer-events-none" />
                                    <div className="w-12 h-12 rounded-xl bg-rose-50 flex items-center justify-center text-rose-600 mb-4 border border-rose-100">
                                        <FileText size={22} />
                                    </div>
                                    <div className="text-slate-500 font-bold text-xs uppercase tracking-wider">Active Templates</div>
                                    <div className="text-3xl font-black text-slate-900 mt-1">
                                        {loadingStats ? <Loader2 className="animate-spin text-slate-300" /> : stats?.activeTemplates ?? 0}
                                    </div>
                                </div>
                            </div>

                            {/* Recent Table Grid */}
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                {/* School List summary */}
                                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm lg:col-span-1 flex flex-col h-[480px]">
                                    <div className="flex justify-between items-center mb-4 pb-4 border-b border-slate-100">
                                        <h3 className="font-bold text-slate-950 flex items-center gap-2">
                                            <School size={18} className="text-violet-600" />
                                            <span>Registered Schools</span>
                                        </h3>
                                        <button
                                            onClick={() => setActiveTab('schools')}
                                            className="text-xs font-semibold text-violet-600 hover:text-violet-700"
                                        >
                                            View All
                                        </button>
                                    </div>
                                    <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                                        {loadingStats ? (
                                            <div className="flex items-center justify-center h-full text-slate-400">
                                                <Loader2 className="animate-spin mr-2" /> Loading...
                                            </div>
                                        ) : schools.length === 0 ? (
                                            <div className="text-center py-12 text-slate-400 text-sm">No schools registered yet.</div>
                                        ) : (
                                            schools.slice(0, 5).map(s => (
                                                <div
                                                    key={s.id}
                                                    onClick={() => { setSelectedSchool(s); setActiveTab('schools'); }}
                                                    className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-violet-100 bg-slate-50/50 hover:bg-violet-50/20 cursor-pointer transition-all"
                                                >
                                                    <div className="min-w-0">
                                                        <div className="font-bold text-slate-900 text-sm truncate">{s.name}</div>
                                                        <div className="text-xs text-slate-500 font-semibold">{s.school_code || 'No Code'}</div>
                                                    </div>
                                                    <span className="text-xs bg-slate-200 text-slate-700 font-bold px-2 py-0.5 rounded-full">
                                                        {s.studentCount ?? 0}
                                                    </span>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>

                                {/* Recent Admissions list */}
                                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm lg:col-span-2 flex flex-col h-[480px]">
                                    <div className="flex justify-between items-center mb-4 pb-4 border-b border-slate-100">
                                        <h3 className="font-bold text-slate-950 flex items-center gap-2">
                                            <UserCheck size={18} className="text-emerald-600" />
                                            <span>Recent Admissions (Last 7 Days)</span>
                                        </h3>
                                        <span className="text-xs bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-full">
                                            {recentAdmissions.length} new
                                        </span>
                                    </div>
                                    <div className="flex-1 overflow-y-auto pr-1">
                                        {loadingRecent ? (
                                            <div className="flex items-center justify-center h-full text-slate-400">
                                                <Loader2 className="animate-spin mr-2" /> Loading...
                                            </div>
                                        ) : recentAdmissions.length === 0 ? (
                                            <div className="flex flex-col items-center justify-center h-full text-slate-400 text-sm">
                                                <Calendar size={40} className="mb-2 text-slate-300" />
                                                <span>No new student admissions in the last 7 days.</span>
                                            </div>
                                        ) : (
                                            <table className="w-full text-left border-collapse text-xs">
                                                <thead>
                                                    <tr className="border-b border-slate-100 text-slate-400 font-bold">
                                                        <th className="py-2.5">Student</th>
                                                        <th className="py-2.5">ID</th>
                                                        <th className="py-2.5">School</th>
                                                        <th className="py-2.5">Grade</th>
                                                        <th className="py-2.5">Date</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {recentAdmissions.map((adm: any) => (
                                                        <tr key={adm.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                                                            <td className="py-3 font-bold text-slate-900">{adm.full_name}</td>
                                                            <td className="py-3 font-semibold text-slate-500">{adm.alphanumeric_id}</td>
                                                            <td className="py-3 text-slate-600 truncate max-w-[140px]">{adm.school?.name || 'N/A'}</td>
                                                            <td className="py-3 font-bold text-slate-700">{adm.current_standard || adm.grade_admission_desired}</td>
                                                            <td className="py-3 text-slate-500 font-medium">{new Date(adm.createdAt).toLocaleDateString('en-IN')}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ───────────────── SCHOOLS TAB ───────────────── */}
                    {activeTab === 'schools' && !selectedSchool && (
                        <div className="space-y-8 animate-in fade-in duration-200">
                            {/* Heading */}
                            <div className="flex justify-between items-center">
                                <div>
                                    <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Schools Configuration</h1>
                                    <p className="text-slate-500 font-medium">Add, configure parameters, and register administration access for school entities.</p>
                                </div>
                                <button
                                    onClick={() => handleOpenSchoolModal()}
                                    className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-bold px-4 py-2.5 rounded-xl shadow-lg shadow-violet-950/20 hover:shadow-violet-950/30 transition-all active:scale-[0.98]"
                                >
                                    <Plus size={16} />
                                    <span>Register New School</span>
                                </button>
                            </div>

                            {/* Search and Filters */}
                            <div className="flex items-center gap-4 bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm">
                                <div className="relative flex-1">
                                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                    <input
                                        type="text"
                                        placeholder="Search schools by name or institution code..."
                                        value={schoolSearch}
                                        onChange={(e) => setSchoolSearch(e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-200 pl-11 pr-4 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-medium text-slate-700"
                                    />
                                </div>
                            </div>

                            {/* Schools Grid */}
                            {loadingSchools ? (
                                <div className="flex flex-col items-center justify-center py-24 text-slate-400">
                                    <Loader2 className="animate-spin text-violet-600 mb-2" size={32} />
                                    <span className="font-semibold text-sm">Fetching school master catalog...</span>
                                </div>
                            ) : filteredSchools.length === 0 ? (
                                <div className="bg-white border border-slate-200 rounded-2xl py-20 text-center flex flex-col items-center justify-center">
                                    <School size={48} className="text-slate-300 mb-3" />
                                    <h3 className="font-bold text-slate-800 text-lg">No Schools Found</h3>
                                    <p className="text-slate-400 text-sm mt-1 max-w-sm">No schools matched your filter or none are registered in the portal.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    {filteredSchools.map((s) => (
                                        <div
                                            key={s.id}
                                            className="bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col justify-between overflow-hidden hover:shadow-md transition-shadow group"
                                        >
                                            {/* Details Header */}
                                            <div className="p-6 border-b border-slate-100 flex-1">
                                                <div className="flex items-start justify-between gap-4">
                                                    <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0 shadow-inner">
                                                        <School className="text-slate-400" size={24} />
                                                    </div>
                                                    <span className="text-[10px] bg-slate-100 text-slate-600 font-black px-2.5 py-1 rounded-full uppercase tracking-wider border border-slate-200">
                                                        {s.school_language || 'english'}
                                                    </span>
                                                </div>
                                                <h3 className="font-extrabold text-slate-900 text-base mt-4 line-clamp-2 leading-snug group-hover:text-violet-600 transition-colors">
                                                    {s.name}
                                                </h3>
                                                <p className="text-xs text-slate-500 font-semibold mt-1">Code: {s.school_code || 'N/A'}</p>

                                                {/* Parameters Grid */}
                                                <div className="grid grid-cols-3 gap-2 mt-6 pt-4 border-t border-slate-50">
                                                    <div className="bg-slate-50 p-2.5 rounded-xl text-center">
                                                        <div className="text-lg font-black text-slate-900">{s.studentCount ?? 0}</div>
                                                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Students</div>
                                                    </div>
                                                    <div className="bg-slate-50 p-2.5 rounded-xl text-center">
                                                        <div className="text-lg font-black text-slate-900">{s.adminCount ?? 0}</div>
                                                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Admins</div>
                                                    </div>
                                                    <div className="bg-slate-50 p-2.5 rounded-xl text-center">
                                                        <div className="text-lg font-black text-slate-900">{s.templateCount ?? 0}</div>
                                                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Templates</div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Action bar */}
                                            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                                                <button
                                                    onClick={() => setSelectedSchool(s)}
                                                    className="text-xs font-bold text-violet-600 hover:text-violet-700 flex items-center gap-1 transition-all"
                                                >
                                                    <span>Configure School</span>
                                                    <ChevronRight size={14} />
                                                </button>
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleOpenSchoolModal(s)}
                                                        className="p-2 rounded-lg bg-white border border-slate-200 hover:border-slate-300 text-slate-600 hover:text-slate-800 transition-colors shadow-sm"
                                                        title="Edit Details"
                                                    >
                                                        <Edit2 size={13} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteSchool(s.id)}
                                                        className="p-2 rounded-lg bg-white border border-slate-200 hover:border-rose-300 text-rose-500 hover:bg-rose-50 transition-colors shadow-sm"
                                                        title="Delete Master Record"
                                                    >
                                                        <Trash2 size={13} />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* ───────────────── SCHOOL MASTER DETAIL VIEW ───────────────── */}
                    {activeTab === 'schools' && selectedSchool && (
                        <div className="space-y-8 animate-in fade-in duration-200">
                            {/* Heading Header */}
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
                                <div>
                                    <button
                                        onClick={() => setSelectedSchool(null)}
                                        className="text-xs font-bold text-slate-500 hover:text-slate-800 mb-2 flex items-center gap-1"
                                    >
                                        &larr; Back to Master Catalog
                                    </button>
                                    <h1 className="text-2xl font-black text-slate-900 leading-tight">{selectedSchool.name}</h1>
                                    <p className="text-slate-500 text-xs mt-1 font-semibold">
                                        ID: {selectedSchool.id} • Registered Language: <span className="uppercase text-violet-600 font-bold bg-violet-50 px-2 py-0.5 rounded-full">{selectedSchool.school_language}</span>
                                    </p>
                                </div>
                                <div className="flex gap-3">
                                    <button
                                        onClick={() => handleOpenSchoolModal(selectedSchool)}
                                        className="flex items-center gap-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-sm font-semibold px-4 py-2 rounded-xl shadow-sm transition-all"
                                    >
                                        <Edit2 size={14} />
                                        <span>Edit Profile</span>
                                    </button>
                                    <a
                                        href={`/school/${selectedSchool.id}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold px-4 py-2 rounded-xl shadow-sm transition-all"
                                    >
                                        <ExternalLink size={14} />
                                        <span>Admission Portal</span>
                                    </a>
                                </div>
                            </div>

                            {/* Details layout Grid */}
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                {/* Left Profile parameters */}
                                <div className="lg:col-span-1 space-y-6">
                                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                                        <h3 className="font-bold text-slate-900 border-b border-slate-100 pb-3">Institution Metadata</h3>

                                        <div className="space-y-3.5 text-xs">
                                            <div>
                                                <div className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Trust / Parent Entity</div>
                                                <div className="font-bold text-slate-800 mt-0.5">{selectedSchool.trust_name || '-'}</div>
                                            </div>
                                            <div>
                                                <div className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Principal Name</div>
                                                <div className="font-bold text-slate-800 mt-0.5">{selectedSchool.principle_name || '-'}</div>
                                            </div>
                                            <div>
                                                <div className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">School Code (Original)</div>
                                                <div className="font-bold text-slate-800 mt-0.5">{selectedSchool.school_code_org || '-'}</div>
                                            </div>
                                            <div>
                                                <div className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">UDISE Number</div>
                                                <div className="font-bold text-slate-800 mt-0.5">{selectedSchool.udise_number || '-'}</div>
                                            </div>
                                            <div>
                                                <div className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">CBSE Affiliation Number</div>
                                                <div className="font-bold text-slate-800 mt-0.5">{selectedSchool.cbsc_affiliation_number || '-'}</div>
                                            </div>
                                            <div>
                                                <div className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Registration / Charter Number</div>
                                                <div className="font-bold text-slate-800 mt-0.5">{selectedSchool.registration_number || '-'}</div>
                                            </div>
                                            <div>
                                                <div className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Office Contact</div>
                                                <div className="font-bold text-slate-800 mt-0.5 flex items-center gap-1.5 mt-0.5">
                                                    <Phone size={12} className="text-slate-400" />
                                                    <span>{selectedSchool.contact_number || '-'}</span>
                                                </div>
                                            </div>
                                            <div>
                                                <div className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Office Email</div>
                                                <div className="font-bold text-slate-800 mt-0.5 flex items-center gap-1.5 mt-0.5">
                                                    <Mail size={12} className="text-slate-400" />
                                                    <span className="truncate block">{selectedSchool.school_email || '-'}</span>
                                                </div>
                                            </div>
                                            <div>
                                                <div className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Campus Address</div>
                                                <div className="font-bold text-slate-700 mt-0.5 leading-relaxed">{selectedSchool.address || '-'}</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Right Side Tabs: Admins, Students, Templates */}
                                <div className="lg:col-span-2 space-y-6">
                                    {/* Sub-tab 1: Admins */}
                                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                                        <div className="flex justify-between items-center border-b border-slate-100 pb-4 mb-4">
                                            <h3 className="font-extrabold text-slate-900 flex items-center gap-2 text-base">
                                                <UserCheck size={18} className="text-violet-600" />
                                                <span>Administrative Users</span>
                                            </h3>
                                            <button
                                                onClick={() => setShowAdminModal(true)}
                                                className="flex items-center gap-1.5 bg-violet-50 hover:bg-violet-100 border border-violet-100 text-violet-700 text-xs font-bold px-3.5 py-2 rounded-xl transition-all"
                                            >
                                                <Plus size={14} />
                                                <span>Register School Admin</span>
                                            </button>
                                        </div>

                                        {loadingAdmins ? (
                                            <div className="py-8 flex justify-center text-slate-400">
                                                <Loader2 className="animate-spin text-slate-300" />
                                            </div>
                                        ) : schoolAdmins.length === 0 ? (
                                            <div className="text-center py-8 text-slate-400 text-xs font-semibold">
                                                No administration accounts registered for this school yet.
                                            </div>
                                        ) : (
                                            <div className="divide-y divide-slate-100">
                                                {schoolAdmins.map(adm => (
                                                    <div key={adm.id} className="py-3 flex items-center justify-between text-xs">
                                                        <div>
                                                            <div className="font-bold text-slate-900">{adm.name}</div>
                                                            <div className="text-slate-500 font-medium">{adm.email}</div>
                                                        </div>
                                                        <button
                                                            onClick={() => handleDeleteAdmin(adm.id)}
                                                            className="p-1.5 text-rose-500 hover:bg-rose-50 border border-transparent hover:border-rose-100 rounded-lg transition-colors"
                                                            title="Revoke Admin Access"
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* Sub-tab 2: Templates configured for this school */}
                                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                                        <div className="flex justify-between items-center border-b border-slate-100 pb-4 mb-4">
                                            <h3 className="font-extrabold text-slate-900 flex items-center gap-2 text-base">
                                                <FileCode size={18} className="text-violet-600" />
                                                <span>Custom Document Templates</span>
                                            </h3>
                                            <button
                                                onClick={() => handleOpenTemplateModal()}
                                                className="flex items-center gap-1.5 bg-violet-50 hover:bg-violet-100 border border-violet-100 text-violet-700 text-xs font-bold px-3.5 py-2 rounded-xl transition-all"
                                            >
                                                <Plus size={14} />
                                                <span>Configure New Template</span>
                                            </button>
                                        </div>

                                        {loadingTemplates ? (
                                            <div className="py-8 flex justify-center text-slate-400">
                                                <Loader2 className="animate-spin text-slate-300" />
                                            </div>
                                        ) : templates.length === 0 ? (
                                            <div className="text-center py-8 text-slate-400 text-xs font-semibold">
                                                No document templates configured for this school yet.
                                            </div>
                                        ) : (
                                            <div className="space-y-4">
                                                {templates.map(tmp => (
                                                    <div
                                                        key={tmp.id}
                                                        className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
                                                    >
                                                        <div className="min-w-0">
                                                            <div className="flex items-center gap-2">
                                                                <span className="font-bold text-slate-900 text-sm truncate">{tmp.template_name}</span>
                                                                <span className="text-[9px] font-black uppercase bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full border border-slate-300">
                                                                    {tmp.template_type}
                                                                </span>
                                                                {!tmp.is_active && (
                                                                    <span className="text-[9px] font-bold bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full">
                                                                        Draft
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <div className="text-slate-500 font-semibold text-[10px] mt-1">
                                                                Page: {tmp.page_size} • Margin: {tmp.margin || 'None'} • Fields: {tmp.fields?.length || 0}
                                                            </div>
                                                        </div>

                                                        {/* Actions */}
                                                        <div className="flex items-center gap-2 shrink-0 md:self-center">
                                                            <button
                                                                onClick={() => handlePreviewTemplate(tmp)}
                                                                className="p-2 rounded-lg bg-white border border-slate-200 hover:border-slate-300 text-slate-600 hover:text-slate-800 transition-colors shadow-sm text-xs flex items-center gap-1.5 font-bold"
                                                                title="Preview PDF Layout"
                                                            >
                                                                <Eye size={13} />
                                                                <span>Preview</span>
                                                            </button>
                                                            <button
                                                                onClick={() => handleOpenTemplateModal(tmp)}
                                                                className="p-2 rounded-lg bg-white border border-slate-200 hover:border-slate-300 text-slate-600 hover:text-slate-800 transition-colors shadow-sm"
                                                                title="Edit Layout & Fields"
                                                            >
                                                                <Edit2 size={13} />
                                                            </button>
                                                            <button
                                                                onClick={() => handleDeleteTemplate(tmp.id)}
                                                                className="p-2 rounded-lg bg-white border border-slate-200 hover:border-rose-300 text-rose-500 hover:bg-rose-50 transition-colors shadow-sm"
                                                                title="Delete Template"
                                                            >
                                                                <Trash2 size={13} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* Sub-tab 3: Student roster (Read-only for platform monitoring) */}
                                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col h-[520px]">
                                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-4">
                                            <h3 className="font-extrabold text-slate-900 flex items-center gap-2 text-base">
                                                <Users size={18} className="text-violet-600" />
                                                <span>Active Student Ledger</span>
                                            </h3>
                                            <div className="relative">
                                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                                                <input
                                                    type="text"
                                                    placeholder="Search ledger..."
                                                    value={studentSearch}
                                                    onChange={(e) => {
                                                        setStudentSearch(e.target.value);
                                                        fetchSchoolStudents(selectedSchool.id, 1, e.target.value);
                                                    }}
                                                    className="bg-slate-50 border border-slate-200 pl-9 pr-4 py-1.5 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-violet-500/50 focus:border-violet-500 transition-all font-medium text-slate-700"
                                                />
                                            </div>
                                        </div>

                                        <div className="flex-1 overflow-y-auto pr-1">
                                            {loadingStudents ? (
                                                <div className="py-8 flex justify-center text-slate-400 h-full items-center">
                                                    <Loader2 className="animate-spin text-slate-300" />
                                                </div>
                                            ) : schoolStudents.length === 0 ? (
                                                <div className="text-center py-12 text-slate-400 text-xs font-semibold flex flex-col items-center justify-center h-full">
                                                    <span>No students admitted to this school yet.</span>
                                                </div>
                                            ) : (
                                                <table className="w-full text-left border-collapse text-xs">
                                                    <thead>
                                                        <tr className="border-b border-slate-100 text-slate-400 font-bold">
                                                            <th className="py-2.5">Student Name</th>
                                                            <th className="py-2.5">Ledger ID</th>
                                                            <th className="py-2.5">Aadhaar</th>
                                                            <th className="py-2.5">Standard</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {schoolStudents.map(std => (
                                                            <tr key={std.grn || std.alphanumeric_id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                                                                <td className="py-3 font-bold text-slate-900">{std.full_name}</td>
                                                                <td className="py-3 font-semibold text-slate-500">{std.alphanumeric_id}</td>
                                                                <td className="py-3 text-slate-600">{std.aadhaar_number}</td>
                                                                <td className="py-3 font-bold text-slate-700">{std.current_standard || std.grade_admission_desired}</td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            )}
                                        </div>

                                        {/* Pagination */}
                                        {studentTotal > 8 && (
                                            <div className="flex justify-between items-center pt-4 border-t border-slate-100 mt-auto text-xs font-semibold">
                                                <span className="text-slate-500">
                                                    Showing {(studentPage - 1) * 8 + 1} - {Math.min(studentPage * 8, studentTotal)} of {studentTotal} ledger entries
                                                </span>
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => fetchSchoolStudents(selectedSchool.id, studentPage - 1, studentSearch)}
                                                        disabled={studentPage === 1}
                                                        className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-slate-600 disabled:opacity-50 transition-colors"
                                                    >
                                                        Prev
                                                    </button>
                                                    <button
                                                        onClick={() => fetchSchoolStudents(selectedSchool.id, studentPage + 1, studentSearch)}
                                                        disabled={studentPage * 8 >= studentTotal}
                                                        className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-slate-600 disabled:opacity-50 transition-colors"
                                                    >
                                                        Next
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ───────────────── SYSTEM SETTINGS TAB ───────────────── */}
                    {activeTab === 'settings' && (
                        <div className="space-y-8 animate-in fade-in duration-200">
                            <div>
                                <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">System Settings</h1>
                                <p className="text-slate-500 font-medium">Control global configuration options, server integrations, and administrative permissions.</p>
                            </div>

                            <div className="max-w-2xl bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                                <div className="p-6 border-b border-slate-100 flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 border border-slate-200">
                                        <Database size={20} />
                                    </div>
                                    <div>
                                        <h3 className="font-extrabold text-slate-950 text-base">Backend & Server Config</h3>
                                        <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mt-0.5">Platform Database connection</p>
                                    </div>
                                </div>

                                <div className="p-6 space-y-6 text-sm">
                                    <div className="flex justify-between items-center py-2.5 border-b border-slate-50">
                                        <span className="font-bold text-slate-700">Sequelize Database Engine</span>
                                        <span className="text-xs font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full flex items-center gap-1.5">
                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                            <span>Connected</span>
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center py-2.5 border-b border-slate-50">
                                        <span className="font-bold text-slate-700">V1 API Service Prefix</span>
                                        <code className="bg-slate-50 border border-slate-200 text-violet-600 font-mono text-xs px-2.5 py-1 rounded-lg">
                                            /api/v1
                                        </code>
                                    </div>
                                    <div className="flex justify-between items-center py-2.5">
                                        <span className="font-bold text-slate-700">Bilingual PDF Rendering engine</span>
                                        <span className="text-xs font-semibold text-slate-500">Puppeteer Headless HTML-to-PDF</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </main>
            </div>

            {/* ── MODALS ── */}

            {/* Modal: School Register/Edit */}
            {showSchoolModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 animate-in fade-in duration-150">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-in zoom-in duration-200">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                            <h3 className="font-extrabold text-slate-950 text-base">
                                {editingSchool ? 'Edit School Details' : 'Register New School Master Record'}
                            </h3>
                            <button onClick={() => setShowSchoolModal(false)} className="text-slate-400 hover:text-slate-600">
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleSaveSchool} className="p-6 space-y-6 text-sm">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="font-bold text-slate-700">School Name *</label>
                                    <input
                                        type="text"
                                        required
                                        value={schoolForm.name}
                                        onChange={(e) => setSchoolForm({ ...schoolForm, name: e.target.value })}
                                        className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-medium text-slate-700"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="font-bold text-slate-700">School Code (Acronym) *</label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="e.g., KILBIL"
                                        value={schoolForm.school_code}
                                        onChange={(e) => setSchoolForm({ ...schoolForm, school_code: e.target.value })}
                                        className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-medium text-slate-700"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="font-bold text-slate-700">Trust / Governing Body Name</label>
                                    <input
                                        type="text"
                                        value={schoolForm.trust_name}
                                        onChange={(e) => setSchoolForm({ ...schoolForm, trust_name: e.target.value })}
                                        className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-medium text-slate-700"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="font-bold text-slate-700">Principal Name</label>
                                    <input
                                        type="text"
                                        value={schoolForm.principle_name}
                                        onChange={(e) => setSchoolForm({ ...schoolForm, principle_name: e.target.value })}
                                        className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-medium text-slate-700"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="font-bold text-slate-700">Registered Language</label>
                                    <select
                                        value={schoolForm.school_language}
                                        onChange={(e) => setSchoolForm({ ...schoolForm, school_language: e.target.value })}
                                        className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-medium text-slate-700"
                                    >
                                        <option value="english">English Only</option>
                                        <option value="marathi">Bilingual English/Marathi</option>
                                    </select>
                                </div>
                                <div className="space-y-1">
                                    <label className="font-bold text-slate-700">School Code (Original Number)</label>
                                    <input
                                        type="text"
                                        value={schoolForm.school_code_org}
                                        onChange={(e) => setSchoolForm({ ...schoolForm, school_code_org: e.target.value })}
                                        className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-medium text-slate-700"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="font-bold text-slate-700">UDISE ID</label>
                                    <input
                                        type="text"
                                        value={schoolForm.udise_number}
                                        onChange={(e) => setSchoolForm({ ...schoolForm, udise_number: e.target.value })}
                                        className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-medium text-slate-700"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="font-bold text-slate-700">CBSE Affiliation No.</label>
                                    <input
                                        type="text"
                                        value={schoolForm.cbsc_affiliation_number}
                                        onChange={(e) => setSchoolForm({ ...schoolForm, cbsc_affiliation_number: e.target.value })}
                                        className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-medium text-slate-700"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="font-bold text-slate-700">Official Office Phone</label>
                                    <input
                                        type="text"
                                        value={schoolForm.contact_number}
                                        onChange={(e) => setSchoolForm({ ...schoolForm, contact_number: e.target.value })}
                                        className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-medium text-slate-700"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="font-bold text-slate-700">Office Email Address</label>
                                    <input
                                        type="email"
                                        value={schoolForm.school_email}
                                        onChange={(e) => setSchoolForm({ ...schoolForm, school_email: e.target.value })}
                                        className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-medium text-slate-700"
                                    />
                                </div>
                            </div>
                            <div className="space-y-1">
                                <label className="font-bold text-slate-700">Campus Address</label>
                                <textarea
                                    value={schoolForm.address}
                                    onChange={(e) => setSchoolForm({ ...schoolForm, address: e.target.value })}
                                    rows={2}
                                    className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-medium text-slate-700"
                                />
                            </div>
                            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setShowSchoolModal(false)}
                                    className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl font-semibold transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-bold shadow-lg shadow-violet-950/10 transition-all active:scale-[0.98]"
                                >
                                    {editingSchool ? 'Save Changes' : 'Register Master Record'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal: Admin association */}
            {showAdminModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 animate-in fade-in duration-150">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md animate-in zoom-in duration-200">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                            <h3 className="font-extrabold text-slate-950 text-base">Register School Administrator</h3>
                            <button onClick={() => setShowAdminModal(false)} className="text-slate-400 hover:text-slate-600">
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleAddAdmin} className="p-6 space-y-4 text-sm">
                            <div className="space-y-1">
                                <label className="font-bold text-slate-700">Administrator Name *</label>
                                <input
                                    type="text"
                                    required
                                    value={newAdmin.name}
                                    onChange={(e) => setNewAdmin({ ...newAdmin, name: e.target.value })}
                                    className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-medium text-slate-700"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="font-bold text-slate-700">Email Address *</label>
                                <input
                                    type="email"
                                    required
                                    value={newAdmin.email}
                                    onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
                                    className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-medium text-slate-700"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="font-bold text-slate-700">Secure Password *</label>
                                <input
                                    type="password"
                                    required
                                    value={newAdmin.password}
                                    onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })}
                                    className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-medium text-slate-700"
                                />
                            </div>
                            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setShowAdminModal(false)}
                                    className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl font-semibold transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-bold shadow-lg shadow-violet-950/10 transition-all active:scale-[0.98]"
                                >
                                    Register Account
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal: Template Register/Edit Layout */}
            {showTemplateModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 animate-in fade-in duration-150">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-6xl max-h-[95vh] overflow-hidden flex flex-col animate-in zoom-in duration-200">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
                            <h3 className="font-extrabold text-slate-950 text-base">
                                {editingTemplate ? 'Configure Certificate Template' : 'Add New Document Template Layout'}
                            </h3>
                            <button onClick={() => setShowTemplateModal(false)} className="text-slate-400 hover:text-slate-600">
                                <X size={20} />
                            </button>
                        </div>
                        <div className="flex-1 overflow-y-auto p-6 flex flex-col lg:flex-row gap-6">
                            {/* Editor Form Left */}
                            <form onSubmit={handleSaveTemplate} className="flex-1 space-y-4 text-sm max-w-2xl">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="font-bold text-slate-700">Template Identifier *</label>
                                        <input
                                            type="text"
                                            required
                                            placeholder="e.g., General Bonafide, Standard Leaving"
                                            value={templateForm.template_name}
                                            onChange={(e) => setTemplateForm({ ...templateForm, template_name: e.target.value })}
                                            className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-medium text-slate-700"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="font-bold text-slate-700">Template Type Category *</label>
                                        <select
                                            value={templateForm.template_type}
                                            onChange={(e) => setTemplateForm({ ...templateForm, template_type: e.target.value })}
                                            className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-medium text-slate-700"
                                        >
                                            <option value="bonafide">Bonafide Certificate</option>
                                            <option value="leaving">Leaving / Transfer Certificate</option>
                                            <option value="idcard">Student ID Card</option>
                                            <option value="idcard_teacher">Teacher ID Card</option>
                                            <option value="admission_form">Admission Form</option>
                                            <option value="general_register">General Register</option>
                                            <option value="attendance">Attendance</option>

                                        </select>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="font-bold text-slate-700">Paper Dimension (PDF page size) *</label>
                                        <select
                                            value={templateForm.page_size}
                                            onChange={(e) => setTemplateForm({ ...templateForm, page_size: e.target.value })}
                                            className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-medium text-slate-700"
                                        >
                                            <option value="A4">A4 (Standard Letter)</option>
                                            <option value="idcard">ID Card (Laminated Pocket Dimensions)</option>
                                            <option value="Letter">US Letter</option>
                                        </select>
                                    </div>
                                    {/* <div className="space-y-1">
                                        <label className="font-bold text-slate-700">Margins</label>
                                        <input
                                            type="text"
                                            placeholder="e.g., 10mm, 0mm"
                                            value={templateForm.margin}
                                            onChange={(e) => setTemplateForm({ ...templateForm, margin: e.target.value })}
                                            className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-medium text-slate-700"
                                        />
                                    </div> */}
                                </div>

                                <div className="space-y-2">
                                    <div className="flex justify-between items-center">
                                        <label className="font-bold text-slate-700 flex items-center gap-1">
                                            <Code size={16} className="text-violet-600" />
                                            <span>HTML & Inline CSS layout editor *</span>
                                        </label>
                                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Use Double Curly Braces For Variables</span>
                                    </div>

                                    <textarea
                                        id="htmlContentArea"
                                        required
                                        rows={12}
                                        value={templateForm.html_content}
                                        onChange={(e) => setTemplateForm({ ...templateForm, html_content: e.target.value })}
                                        className="w-full bg-slate-900 border border-slate-800 text-slate-300 font-mono text-xs px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500 transition-all leading-relaxed"
                                    />
                                </div>

                                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                                    <button
                                        type="button"
                                        onClick={handleLivePreview}
                                        className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl font-bold transition-colors flex items-center gap-1.5 shadow-sm"
                                    >
                                        <Eye size={16} className="text-violet-600" />
                                        <span>Preview Layout</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setShowTemplateModal(false)}
                                        className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl font-semibold transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-5 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-bold shadow-lg shadow-violet-950/10 transition-all active:scale-[0.98]"
                                    >
                                        Save Template Layout
                                    </button>
                                </div>
                            </form>

                            {/* Placeholders side helper panel Right */}
                            <div className="w-full lg:w-80 shrink-0 bg-slate-50 p-4 border border-slate-200 rounded-2xl flex flex-col h-full lg:h-[480px]">
                                <h4 className="font-bold text-slate-900 text-sm border-b border-slate-200 pb-2 mb-3">Placeholders Reference</h4>
                                <p className="text-xs text-slate-400 mb-4 leading-normal">Select a variable field to copy and auto-inject it at your current cursor position.</p>

                                <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                                    {/* Built-ins */}
                                    <div className="space-y-1">
                                        <div className="text-[9px] font-black text-violet-700 uppercase tracking-widest mb-1.5 mt-3">School Details</div>
                                        {[
                                            'name', 'contact_number', 'other_details', 'school_code', 'address', 'trust_name', 'affiliation_no', 'reg_no', 'school_language', 'registration_number', 'school_email', 'cbsc_affiliation_number', 'udise_number', 'principle_name', 'school_code_org'
                                        ].map(ph => (
                                            <button
                                                key={ph}
                                                type="button"
                                                onClick={() => insertPlaceholder(`school.${ph}`)}
                                                className="w-full text-left font-mono text-[10px] text-slate-600 hover:text-violet-600 bg-white hover:bg-violet-50 border border-slate-200/80 hover:border-violet-200 px-2 py-1.5 rounded-lg flex items-center justify-between shadow-sm transition-all"
                                            >
                                                <span>{`{{school.${ph}}}`}</span>
                                                <Plus size={10} className="text-slate-400" />
                                            </button>
                                        ))}

                                        <div className="text-[9px] font-black text-violet-700 uppercase tracking-widest mb-1.5">Standard Student Fields</div>
                                        {[
                                            'full_name', 'dob', 'gender', 'aadhaar_number', 'permanent_address', 'pincode',
                                            'mothers_name', 'fathers_name', 'local_address', 'religion', 'caste', 'category',
                                            'mobile_number_self', 'mobile_number_guardian', 'grn', 'current_standard',
                                            'current_division', 'current_roll_number', 'admission_date', 'birth_place',
                                            'last_attended_school', 'state', 'nationality', 'current_date', 'issue_date'
                                        ].map(ph => (
                                            <button
                                                key={ph}
                                                type="button"
                                                onClick={() => insertPlaceholder(ph)}
                                                className="w-full text-left font-mono text-[10px] text-slate-600 hover:text-violet-600 bg-white hover:bg-violet-50 border border-slate-200/80 hover:border-violet-200 px-2 py-1.5 rounded-lg flex items-center justify-between shadow-sm transition-all"
                                            >
                                                <span>{`{{${ph}}}`}</span>
                                                <Plus size={10} className="text-slate-400" />
                                            </button>
                                        ))}

                                        <div className="text-[9px] font-black text-violet-700 uppercase tracking-widest mb-1.5 mt-3">Marathi Standard Fields</div>
                                        {[
                                            'full_name_marathi', 'permanent_address_marathi', 'local_address_marathi',
                                            'mothers_name_marathi', 'fathers_name_marathi', 'birth_place_marathi',
                                            'caste_marathi', 'religion_marathi', 'mother_tongue_marathi',
                                            'last_attended_school_marathi', 'parent_occupation_marathi', 'dob_words_marathi'
                                        ].map(ph => (
                                            <button
                                                key={ph}
                                                type="button"
                                                onClick={() => insertPlaceholder(`lingual_details.${ph}`)}
                                                className="w-full text-left font-mono text-[10px] text-slate-600 hover:text-violet-600 bg-white hover:bg-violet-50 border border-slate-200/80 hover:border-violet-200 px-2 py-1.5 rounded-lg flex items-center justify-between shadow-sm transition-all"
                                            >
                                                <span>{`{{lingual_details.${ph}}}`}</span>
                                                <Plus size={10} className="text-slate-400" />
                                            </button>
                                        ))}


                                    </div>

                                    {/* Configured fields if editing */}
                                    {editingTemplate?.fields && editingTemplate.fields.length > 0 && (
                                        <div className="space-y-1 pt-4">
                                            <div className="text-[9px] font-black text-violet-700 uppercase tracking-widest mb-1.5">Custom Template Fields</div>
                                            {editingTemplate.fields.map(field => (
                                                <button
                                                    key={field.id}
                                                    type="button"
                                                    onClick={() => insertPlaceholder(field.field_key)}
                                                    className="w-full text-left font-mono text-[10px] text-slate-600 hover:text-violet-600 bg-white hover:bg-violet-50 border border-slate-200/80 hover:border-violet-200 px-2 py-1.5 rounded-lg flex items-center justify-between shadow-sm transition-all"
                                                >
                                                    <span>{`{{${field.field_key}}}`}</span>
                                                    <Plus size={10} className="text-slate-400" />
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Fields Config Section (If template exists) */}
                        {editingTemplate && (
                            <div className="border-t border-slate-200 p-6 shrink-0 bg-slate-50/50">
                                <div className="flex justify-between items-center mb-4">
                                    <h4 className="font-extrabold text-slate-900 text-sm">Dynamic Inputs Configuration</h4>
                                    <button
                                        onClick={() => handleOpenFieldModal()}
                                        className="flex items-center gap-1.5 bg-violet-50 hover:bg-violet-100 border border-violet-100 text-violet-700 text-xs font-bold px-3 py-1.5 rounded-lg transition-all"
                                    >
                                        <Plus size={14} />
                                        <span>Add Custom Field</span>
                                    </button>
                                </div>

                                <div className="flex flex-wrap gap-3 max-h-[140px] overflow-y-auto">
                                    {editingTemplate.fields?.map(field => (
                                        <div
                                            key={field.id}
                                            className="bg-white border border-slate-200 px-3.5 py-2 rounded-xl flex items-center gap-3 text-xs shadow-sm hover:border-slate-300 transition-colors"
                                        >
                                            <div>
                                                <span className="font-bold text-slate-900">{field.field_label}</span>
                                                <span className="font-mono text-[9px] text-slate-400 ml-1">({field.field_key})</span>
                                            </div>
                                            <div className="flex gap-1.5">
                                                <button
                                                    onClick={() => handleOpenFieldModal(field)}
                                                    className="p-1 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                                                >
                                                    <Edit2 size={12} />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteField(editingTemplate.id, field.id)}
                                                    className="p-1 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors"
                                                >
                                                    <X size={12} />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                    {(!editingTemplate.fields || editingTemplate.fields.length === 0) && (
                                        <span className="text-slate-400 text-xs py-2">No custom template fields configured. Only default school-form variables are available.</span>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Modal: Dynamic Custom Template Field editor */}
            {showFieldModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 animate-in fade-in duration-150">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md animate-in zoom-in duration-200">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                            <h3 className="font-extrabold text-slate-950 text-base">
                                {editingField ? 'Configure Input Attribute' : 'Create Custom Input Attribute'}
                            </h3>
                            <button onClick={() => setShowFieldModal(false)} className="text-slate-400 hover:text-slate-600">
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={(e) => handleSaveField(e, editingTemplate!.id)} className="p-6 space-y-4 text-sm">
                            <div className="space-y-1">
                                <label className="font-bold text-slate-700">Attribute Key *</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g., father_occupation, issue_authority"
                                    value={newField.field_key}
                                    onChange={(e) => setNewField({ ...newField, field_key: e.target.value.toLowerCase().replace(/\s+/g, '_') })}
                                    className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-medium text-slate-700"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="font-bold text-slate-700">Display Label *</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g., Father Occupation, Issue Authority"
                                    value={newField.field_label}
                                    onChange={(e) => setNewField({ ...newField, field_label: e.target.value })}
                                    className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-medium text-slate-700"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="font-bold text-slate-700">Field Input Type *</label>
                                <select
                                    value={newField.field_type}
                                    onChange={(e) => setNewField({ ...newField, field_type: e.target.value as any })}
                                    className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-medium text-slate-700"
                                >
                                    <option value="text">Single Line Text</option>
                                    <option value="number">Numeric</option>
                                    <option value="date">Calendar Date</option>
                                    <option value="select">Dropdown Menu Options</option>
                                    <option value="textarea">Multiline Textarea</option>
                                </select>
                            </div>

                            {newField.field_type === 'select' && (
                                <div className="space-y-1">
                                    <label className="font-bold text-slate-700">Dropdown Options (JSON string array) *</label>
                                    <input
                                        type="text"
                                        required
                                        placeholder='e.g., ["Option A", "Option B"]'
                                        value={newField.field_options}
                                        onChange={(e) => setNewField({ ...newField, field_options: e.target.value })}
                                        className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all font-medium text-slate-700 font-mono text-xs"
                                    />
                                </div>
                            )}

                            <div className="flex items-center justify-between py-2 bg-slate-50 px-3 rounded-xl border border-slate-200/80">
                                <span className="font-bold text-slate-700 text-xs">Required Input</span>
                                <input
                                    type="checkbox"
                                    checked={newField.is_required}
                                    onChange={(e) => setNewField({ ...newField, is_required: e.target.checked })}
                                    className="w-4 h-4 text-violet-600 border-slate-300 rounded focus:ring-violet-500"
                                />
                            </div>

                            <div className="flex items-center justify-between py-2 bg-slate-50 px-3 rounded-xl border border-slate-200/80">
                                <span className="font-bold text-slate-700 text-xs">Marathi Bilingual translation support</span>
                                <select
                                    value={newField.is_bilingual}
                                    onChange={(e) => setNewField({ ...newField, is_bilingual: e.target.value })}
                                    className="bg-transparent border-0 text-xs focus:ring-0 font-bold text-slate-700 text-right cursor-pointer focus:outline-none"
                                >
                                    <option value="N">English Only</option>
                                    <option value="Y">Transliteration (Bilingual)</option>
                                </select>
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setShowFieldModal(false)}
                                    className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl font-semibold transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-bold shadow-lg shadow-violet-950/10 transition-all active:scale-[0.98]"
                                >
                                    Save Input Attribute
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal: PDF rendering preview */}
            {showPreviewModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 animate-in fade-in duration-150">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-4xl h-[90vh] flex flex-col overflow-hidden animate-in zoom-in duration-200">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0 bg-slate-50">
                            <h3 className="font-extrabold text-slate-950 text-sm">Document PDF Rendering Layout Preview</h3>
                            <button onClick={() => setShowPreviewModal(false)} className="text-slate-400 hover:text-slate-600">
                                <X size={20} />
                            </button>
                        </div>
                        <div className="flex-1 bg-slate-100 p-6 flex justify-center items-center">
                            {loadingPreview ? (
                                <div className="text-center text-slate-400 font-semibold flex flex-col items-center gap-2">
                                    <Loader2 className="animate-spin text-violet-600" size={32} />
                                    <span>Rendering high quality Puppeteer PDF...</span>
                                </div>
                            ) : previewHtml ? (
                                <iframe src={previewHtml} className="w-full h-full rounded-xl border border-slate-300 shadow-inner" />
                            ) : (
                                <span className="text-slate-400 text-sm">Failed to load preview.</span>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export const SuperAdminDashboardPage = SuperAdminDashboard;
