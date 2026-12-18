import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import {
    School,
    LogOut,
    Search,
    Users,
    Edit3,
    ChevronRight,
    Loader2,
    Calendar,
    GraduationCap,
    Info,
    X,
    Save,
    LayoutDashboard,
    Award,
    Settings,
    FileSpreadsheet,
    Upload,
    FileText,
    Filter,
    Plus,
    FileDown,
    MoreHorizontal,
    Trash2,
    Eye,
    Download,
    Check,
    AlertCircle,
    Camera,
    ImageIcon,
    ArrowLeft,
    UserCheck
} from 'lucide-react';
import { schoolFormService, SchoolDetails, AdmissionPayload, CertificateTemplate, CertificateField, Teacher, TransferCertificateRecord } from '../../../services/school-form.service';
import { PoweredBy } from './student-admission';
import Cropper, { Area } from 'react-easy-crop';
import { getCroppedImg } from '../../../utils/imageCrop';

const StatusBadge = ({ value }: { value: string | undefined }) => (
    <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase ${value ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'
        }`}>
        {value ? 'Completed' : 'Pending'}
    </span>
);

interface SidebarItemProps {
    icon: React.ElementType;
    label: string;
    active: boolean;
    onClick: () => void;
}

const SidebarItem = ({ icon: Icon, label, active, onClick }: SidebarItemProps) => (
    <button
        onClick={onClick}
        className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all duration-200 group ${active
            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200'
            : 'text-slate-500 hover:bg-indigo-50 hover:text-indigo-600'
            }`}
    >
        <Icon size={20} className={active ? 'text-white' : 'text-slate-400 group-hover:text-indigo-600'} />
        <span className="font-bold text-sm">{label}</span>
    </button>
);

export default function SchoolAdminDashboard() {
    const { schoolId } = useParams();
    const navigate = useNavigate();
    const [schoolDetails, setSchoolDetails] = useState<SchoolDetails | null>(null);
    const [students, setStudents] = useState<AdmissionPayload[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedStudent, setSelectedStudent] = useState<AdmissionPayload | null>(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [newStudent, setNewStudent] = useState<Partial<AdmissionPayload>>({});
    const [adding, setAdding] = useState(false);
    type DashboardTab = 'dashboard' | 'certificates' | 'transfer_certificates' | 'settings' | 'student_onboard' | 'export_data' | 'manage_teachers';
    const [activeTab, setActiveTab] = useState<DashboardTab>('dashboard');
    const [teachers, setTeachers] = useState<Teacher[]>([]);
    const [selectedTeacher, setSelectedTeacher] = useState<Partial<Teacher> | null>(null);
    const [isTeacherModalOpen, setIsTeacherModalOpen] = useState(false);
    const [teacherSearchTerm, setTeacherSearchTerm] = useState('');
    const [teacherSubmitting, setTeacherSubmitting] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [lastUploadResult, setLastUploadResult] = useState<{ successCount: number; skipCount: number; message: string } | null>(null);
    const [selectedStandard, setSelectedStandard] = useState<string>('All');
    const [selectedStatus, setSelectedStatus] = useState<string>('Active');
    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 100;

    // Transfer Certificate Dashboard Tab States
    const [generatedTCs, setGeneratedTCs] = useState<TransferCertificateRecord[]>([]);
    const [tcLoading, setTcLoading] = useState<boolean>(false);
    const [tcSearchTerm, setTcSearchTerm] = useState<string>('');
    const [tcTotalCount, setTcTotalCount] = useState<number>(0);

    const STANDARDS = [
        'Nursery', 'LKG', 'UKG',
        '1st Standard', '2nd Standard', '3rd Standard', '4th Standard', '5th Standard',
        '6th Standard', '7th Standard', '8th Standard', '9th Standard', '10th Standard',
    ];

    useEffect(() => {
        const token = localStorage.getItem('school_admin_token');
        if (!token) {
            navigate('/school/admin/sign-in');
            return;
        }

        fetchData();
    }, [schoolId, navigate]);

    useEffect(() => {
        if (activeTab === 'transfer_certificates' && schoolId) {
            fetchGeneratedTCs();
        }
    }, [activeTab, schoolId, tcSearchTerm]);

    const fetchData = async () => {
        setLoading(true);
        try {
            if (schoolId) {
                const [details, studentsData, templatesData, teachersData, tcData] = await Promise.all([
                    schoolFormService.getSchoolDetails(schoolId),
                    schoolFormService.getSchoolStudents(),
                    schoolFormService.getTemplatesBySchool(schoolId),
                    schoolFormService.getTeachers(),
                    schoolFormService.getGeneratedTransferCertificates(schoolId, 1, 100, '')
                ]);
                setSchoolDetails(details);
                setStudents(studentsData);
                setAvailableTemplates(templatesData);
                setTeachers(teachersData);
                if (tcData) {
                    setGeneratedTCs(tcData.data);
                    setTcTotalCount(tcData.total);
                }
            }
        } catch (error) {
            toast.error('Failed to load dashboard data');
            localStorage.removeItem('school_admin_token');
            navigate('/school/admin/sign-in');
        } finally {
            setLoading(false);
        }
    };

    const fetchGeneratedTCs = async () => {
        if (!schoolId) return;
        setTcLoading(true);
        try {
            const result = await schoolFormService.getGeneratedTransferCertificates(
                schoolId,
                1,
                100,
                tcSearchTerm
            );
            setGeneratedTCs(result.data);
            setTcTotalCount(result.total);
        } catch (err) {
            console.error('Failed to load generated TCs:', err);
        } finally {
            setTcLoading(false);
        }
    };

    const fetchTeachers = async () => {
        try {
            const data = await schoolFormService.getTeachers();
            setTeachers(data);
        } catch (error) {
            toast.error('Failed to load teachers');
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('school_admin_token');
        navigate('/school/admin/sign-in');
    };

    const handleTeacherSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedTeacher?.full_name) {
            toast.error('Full name is required');
            return;
        }

        setTeacherSubmitting(true);
        try {
            if (selectedTeacher.id) {
                await schoolFormService.updateTeacher(selectedTeacher.id, selectedTeacher);
                toast.success('Teacher updated successfully');
            } else {
                await schoolFormService.addTeacher(selectedTeacher);
                toast.success('Teacher added successfully');
            }
            setIsTeacherModalOpen(false);
            setSelectedTeacher(null);
            fetchTeachers();
        } catch (error) {
            toast.error('Failed to save teacher');
        } finally {
            setTeacherSubmitting(false);
        }
    };

    const handleTeacherDelete = async (id: string) => {
        if (!window.confirm('Are you sure you want to delete this teacher?')) return;
        try {
            await schoolFormService.deleteTeacher(id);
            toast.success('Teacher deleted successfully');
            fetchTeachers();
        } catch (error) {
            toast.error('Failed to delete teacher');
        }
    };

    const openEditModal = (student: AdmissionPayload) => {
        setSelectedStudent({ ...student });
        setIsEditModalOpen(true);
    };

    const handleTransliteration = async (englishText: string, marathiKey: string) => {
        if (!englishText) {
            setSelectedStudent(prev => prev ? ({
                ...prev,
                lingual_details: { ...(prev as any).lingual_details || {}, [marathiKey]: '' }
            }) : null);
            return;
        }

        if (schoolDetails?.school_language?.toLowerCase() !== 'marathi') return;

        try {
            const transliterated = await schoolFormService.transliterate(englishText, 'mr');
            setSelectedStudent(prev => prev ? ({
                ...prev,
                lingual_details: { ...(prev as any).lingual_details || {}, [marathiKey]: transliterated }
            }) : null);
        } catch (error) {
            console.error('Transliteration failed:', error);
        }
    };

    const handleUpdateChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        if (selectedStudent) {
            setSelectedStudent(prev => prev ? ({ ...prev, [name]: value }) : null);

            // Real-time transliteration mapping
            const marathiKeyMap: Record<string, string> = {
                'full_name': 'full_name_marathi',
                'permanent_address': 'permanent_address_marathi',
                'local_address': 'local_address_marathi',
                'mothers_name': 'mothers_name_marathi',
                'fathers_name': 'fathers_name_marathi',
                'parent_occupation': 'parent_occupation_marathi',
                'religion': 'religion_marathi',
                'caste': 'caste_marathi',
                'mother_tongue': 'mother_tongue_marathi',
                'birth_place': 'birth_place_marathi',
                'last_attended_school': 'last_attended_school_marathi',
            };

            const marathiKey = marathiKeyMap[name];
            if (marathiKey && schoolDetails?.school_language?.toLowerCase() === 'marathi') {
                if (transliterationTimerRef.current[marathiKey]) {
                    clearTimeout(transliterationTimerRef.current[marathiKey]);
                }

                if (value === '') {
                    setSelectedStudent(prev => prev ? ({
                        ...prev,
                        lingual_details: { ...(prev as any).lingual_details || {}, [marathiKey]: '' }
                    }) : null);
                } else if (value.endsWith(' ')) {
                    handleTransliteration(value, marathiKey);
                } else {
                    transliterationTimerRef.current[marathiKey] = setTimeout(() => {
                        handleTransliteration(value, marathiKey);
                    }, 400);
                }
            }
        }
    };

    const handleLingualChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        if (selectedStudent) {
            setSelectedStudent(prev => prev ? ({
                ...prev,
                lingual_details: {
                    ...(prev as any).lingual_details || {},
                    [name]: value
                }
            }) : null);
        }
    };

    const handleUpdateSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const student = selectedStudent as any;
        if (!student || !student.numeric_id) return;

        setSubmitting(true);
        try {
            const numericId = student.numeric_id;
            // Exclude internal IDs and only send the data fields
            const { id, numeric_id, alphanumeric_id, createdAt, updatedAt, ...updates } = student;

            await schoolFormService.updateStudentInstitutionalDetails(numericId, updates);
            toast.success('Student records updated successfully');
            setIsEditModalOpen(false);
            fetchData();
        } catch (error) {
            toast.error('Failed to update student details');
        } finally {
            setSubmitting(false);
        }
    };

    const handleAddTransliteration = async (englishText: string, marathiKey: string) => {
        if (!englishText) {
            setNewStudent(prev => ({
                ...prev,
                lingual_details: { ...(prev as any).lingual_details || {}, [marathiKey]: '' }
            }));
            return;
        }

        if (schoolDetails?.school_language?.toLowerCase() !== 'marathi') return;

        try {
            const transliterated = await schoolFormService.transliterate(englishText, 'mr');
            setNewStudent(prev => ({
                ...prev,
                lingual_details: { ...(prev as any).lingual_details || {}, [marathiKey]: transliterated }
            }));
        } catch (error) {
            console.error('Transliteration failed:', error);
        }
    };

    const handleAddChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setNewStudent(prev => ({ ...prev, [name]: value }));

        // Real-time transliteration mapping
        const marathiKeyMap: Record<string, string> = {
            'full_name': 'full_name_marathi',
            'permanent_address': 'permanent_address_marathi',
            'local_address': 'local_address_marathi',
            'mothers_name': 'mothers_name_marathi',
            'fathers_name': 'fathers_name_marathi',
            'parent_occupation': 'parent_occupation_marathi',
            'religion': 'religion_marathi',
            'caste': 'caste_marathi',
            'mother_tongue': 'mother_tongue_marathi',
            'birth_place': 'birth_place_marathi',
            'last_attended_school': 'last_attended_school_marathi',
        };

        const marathiKey = marathiKeyMap[name];
        if (marathiKey && schoolDetails?.school_language?.toLowerCase() === 'marathi') {
            if (transliterationTimerRef.current[marathiKey]) {
                clearTimeout(transliterationTimerRef.current[marathiKey]);
            }

            if (value === '') {
                setNewStudent(prev => ({
                    ...prev,
                    lingual_details: { ...(prev as any).lingual_details || {}, [marathiKey]: '' }
                }));
            } else if (value.endsWith(' ')) {
                handleAddTransliteration(value, marathiKey);
            } else {
                transliterationTimerRef.current[marathiKey] = setTimeout(() => {
                    handleAddTransliteration(value, marathiKey);
                }, 400);
            }
        }
    };

    const handleAddLingualChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setNewStudent(prev => ({
            ...prev,
            lingual_details: {
                ...(prev as any).lingual_details || {},
                [name]: value
            }
        }));
    };

    const handleAddSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!schoolId) return;

        setAdding(true);
        try {
            await schoolFormService.submitAdmission(schoolId, newStudent as any);
            toast.success('Student added successfully');
            setIsAddModalOpen(false);
            setNewStudent({});
            fetchData();
        } catch (error) {
            toast.error('Failed to add student');
        } finally {
            setAdding(false);
        }
    };

    const [certificateSubTab, setCertificateSubTab] = useState<'bonafide' | 'leaving' | 'idcard' | 'idcard_teacher' | 'attendance' | 'general_register' | 'admission_form'>('bonafide');

    // Unified Preview Modal States
    const [isPreviewModalActive, setIsPreviewModalActive] = useState(false);
    const [previewStudent, setPreviewStudent] = useState<AdmissionPayload | Teacher | null>(null);
    const [previewType, setPreviewType] = useState<'bonafide' | 'leaving' | 'idcard' | 'idcard_teacher' | 'attendance' | 'general_register' | 'admission_form'>('bonafide');
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [isPreviewGenerating, setIsPreviewGenerating] = useState(false);
    const [isPreviewUpdating, setIsPreviewUpdating] = useState(false);
    const [downloadFileName, setDownloadFileName] = useState<string>('document.pdf');
    const [documentStats, setDocumentStats] = useState<Record<string, { count: number; latest_serial: number; next_serial?: number }>>({});
    // Dynamic Template States
    const [availableTemplates, setAvailableTemplates] = useState<CertificateTemplate[]>([]);
    const [activeTemplate, setActiveTemplate] = useState<CertificateTemplate | null>(null);
    const [dynamicFields, setDynamicFields] = useState<CertificateField[]>([]);


    // Photo capture state for ID card
    const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
    const [isCameraActive, setIsCameraActive] = useState(false);
    const videoRef = React.useRef<HTMLVideoElement>(null);
    const streamRef = React.useRef<MediaStream | null>(null);

    React.useEffect(() => {
        if (isCameraActive && videoRef.current && streamRef.current) {
            videoRef.current.srcObject = streamRef.current;
        }
    }, [isCameraActive]);

    // Image cropping state
    const [tempImage, setTempImage] = useState<string | null>(null);
    const [isCropModalOpen, setIsCropModalOpen] = useState(false);
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [aspectRatio, setAspectRatio] = useState<number | undefined>(3 / 4);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
    const [isCropping, setIsCropping] = useState(false);

    // Timers for real-time debounced transliteration
    const transliterationTimerRef = React.useRef<{ [key: string]: NodeJS.Timeout }>({});
    const previewTransliterationTimerRef = React.useRef<{ [key: string]: NodeJS.Timeout }>({});

    const triggerPreviewGeneration = async (
        type: 'bonafide' | 'leaving' | 'idcard' | 'idcard_teacher' | 'attendance' | 'general_register' | 'admission_form',
        student: AdmissionPayload | Teacher,
        photo: string | null = null,
        template: CertificateTemplate | null = null,
        statsOverride?: Record<string, { count: number; latest_serial: number; next_serial?: number }>
    ) => {
        const numericId = (student as any).numeric_id;
        if (!numericId && type !== 'idcard' && type !== 'idcard_teacher') return;

        setIsPreviewGenerating(true);
        try {
            let url: string | null = '';

            const currentStats = statsOverride || documentStats;
            const serialNumber = currentStats?.[type]?.latest_serial || currentStats?.[type]?.next_serial;

            if (template) {
                // Dynamic HTML Template logic
                // Convert school logo to base64 for Puppeteer rendering
                const logoPath = schoolDetails?.logo_image_name
                    ? `/school-logos/${schoolDetails.logo_image_name}`
                    : '/school-logos/school_logo.png';
                const schoolLogoBase64 = await schoolFormService.convertAssetToBase64(logoPath);
                console.log('Logo base64 length:', schoolLogoBase64.length);

                const dataToRender = {
                    ...student,
                    school: schoolDetails,
                    serial_number: serialNumber,
                    student_photo: photo || (student as any).student_photo || '/placeholder_student.png',
                    school_logo_base64: schoolLogoBase64
                };
                const renderedHtml = schoolFormService.renderHtmlTemplate(template.html_content, dataToRender);
                url = await schoolFormService.generateHighQualityPdf(renderedHtml, template.page_size);
                setDownloadFileName(`${student.full_name}_${template.template_name}.pdf`);
            } else if (type === 'bonafide') {
                if (!schoolDetails) throw new Error('School details missing');
                url = await schoolFormService.generateBonafideCertificatePdf(schoolDetails, student as AdmissionPayload, serialNumber);
                setDownloadFileName(`${student.full_name}_Bonafide.pdf`);
            } else if (type === 'leaving') {
                if (!schoolDetails) throw new Error('School details missing');
                url = await schoolFormService.generateTransferCertificatePdf(schoolDetails, student as AdmissionPayload, serialNumber);
                setDownloadFileName(`${student.full_name}_Transfer_Certificate.pdf`);
            } else if (type === 'attendance') {
                if (!schoolDetails) throw new Error('School details missing');
                url = await schoolFormService.generateAttendanceCertificatePdf(
                    schoolDetails,
                    student as AdmissionPayload,
                    (student as any).attendance_percentage
                );
                setDownloadFileName(`${student.full_name}_Attendance.pdf`);
            } else if (type === 'idcard') {
                if (!schoolDetails) throw new Error('School details missing');
                // url = await schoolFormService.generateIdCardPdf(
                //     schoolDetails,
                //     student,
                //     photo
                // );
                url = await schoolFormService.generateIdCardImageJpeg(
                    schoolDetails,
                    student as AdmissionPayload,
                    photo
                );
                setDownloadFileName(`${student.full_name}_ID_Card.jpg`);
            } else if (type === 'idcard_teacher') {
                if (!schoolDetails) throw new Error('School details missing');
                url = await schoolFormService.generateIdCardTeacher(
                    schoolDetails,
                    student as Teacher,
                    photo
                );
                setDownloadFileName(`${student.full_name}_Teacher_ID_Card.jpg`);
            } else if (type === 'general_register') {
                if (!schoolDetails) throw new Error('School details missing');
                url = await schoolFormService.generateGeneralRegisterPdf(schoolDetails, student as AdmissionPayload);
                setDownloadFileName(`${student.full_name}_General_Register.pdf`);
            } else if (type === 'admission_form') {
                if (!schoolDetails) throw new Error('School details missing');
                url = await schoolFormService.generateAdmissionPdf(schoolDetails, student as AdmissionPayload);
                setDownloadFileName(`${student.full_name}_Admission_Form.pdf`);
            }
            if (url) setPreviewUrl(url);
        } catch (error) {
            console.error(`Failed to generate ${type} preview:`, error);
            toast.error(`Failed to generate ${type} preview`);
        } finally {
            setIsPreviewGenerating(false);
        }
    };

    const openUnifiedPreview = async (type: 'bonafide' | 'leaving' | 'idcard' | 'idcard_teacher' | 'attendance' | 'general_register' | 'admission_form', student: AdmissionPayload | Teacher) => {
        setPreviewType(type);
        let activeStudentData = { ...student };
        setPreviewUrl(null);
        setCapturedPhoto(null);
        stopCamera();

        const targetStudentId = (student as any).student_id || (student as any).alphanumeric_id || (student as any).id || (student as any).numeric_id;

        // If previewing Transfer Certificate, check if saved TC details exist
        if (type === 'leaving' && schoolId && targetStudentId) {
            try {
                const existingTC = await schoolFormService.getTransferCertificate(schoolId, String(targetStudentId));
                if (existingTC) {
                    const { id: tcDbId, ...tcDetails } = existingTC;
                    activeStudentData = {
                        ...activeStudentData,
                        ...tcDetails,
                        sl_no: existingTC.sl_no || existingTC.tc_number || (student as any).sl_no,
                    };
                    toast.success('Loaded saved Transfer Certificate details');
                }
            } catch (tcErr) {
                console.error('Error checking saved Transfer Certificate:', tcErr);
            }
        }

        setPreviewStudent(activeStudentData);

        let fetchedStats: Record<string, { count: number; latest_serial: number; next_serial?: number }> = {};
        if ((student as any).numeric_id) {
            try {
                fetchedStats = await schoolFormService.getStudentDocumentStats((student as any).id || (student as any).numeric_id);
                setDocumentStats(fetchedStats);
            } catch (err) {
                console.error("Failed to fetch document stats");
            }
        }

        // Check for dynamic template
        const template = availableTemplates.find(t => t.template_type === type && t.is_active);
        if (template) {
            setActiveTemplate(template);
            setDynamicFields(template.fields || []);
        } else {
            setActiveTemplate(null);
            setDynamicFields([]);
        }

        setIsPreviewModalActive(true);
        triggerPreviewGeneration(type, activeStudentData, null, template, fetchedStats);
    };

    const handlePreviewTransliteration = async (englishText: string, marathiKey: string, isDynamicField: boolean = false) => {
        if (!englishText) {
            setPreviewStudent(prev => prev ? ({
                ...prev,
                [marathiKey]: '',
                lingual_details: { ...(prev as any).lingual_details || {}, [marathiKey]: '' }
            }) : null);
            return;
        }

        if (schoolDetails?.school_language?.toLowerCase() !== 'marathi') return;

        try {
            const transliterated = isDynamicField
                ? await schoolFormService.translateOrTransliterate(englishText, 'mr')
                : await schoolFormService.transliterate(englishText, 'mr');
            setPreviewStudent(prev => prev ? ({
                ...prev,
                [marathiKey]: transliterated,
                lingual_details: { ...(prev as any).lingual_details || {}, [marathiKey]: transliterated }
            }) : null);
        } catch (error) {
            console.error('Transliteration failed:', error);
        }
    };

    const handlePreviewFieldChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        if (previewStudent) {
            setPreviewStudent(prev => prev ? ({ ...prev, [name]: value }) : null);

            // Real-time transliteration mapping
            const marathiKeyMap: Record<string, string> = {
                'full_name': 'full_name_marathi',
                'permanent_address': 'permanent_address_marathi',
                'local_address': 'local_address_marathi',
                'mothers_name': 'mothers_name_marathi',
                'fathers_name': 'fathers_name_marathi',
                'parent_occupation': 'parent_occupation_marathi',
                'religion': 'religion_marathi',
                'caste': 'caste_marathi',
                'mother_tongue': 'mother_tongue_marathi',
                'birth_place': 'birth_place_marathi',
                'last_attended_school': 'last_attended_school_marathi',
            };

            let marathiKey = marathiKeyMap[name];
            const isBilingualDynamic = dynamicFields.some(df => df.field_key === name && df.is_bilingual === 'Y');
            if (isBilingualDynamic) {
                marathiKey = name;
            }

            if (marathiKey && schoolDetails?.school_language?.toLowerCase() === 'marathi') {
                if (previewTransliterationTimerRef.current[marathiKey]) {
                    clearTimeout(previewTransliterationTimerRef.current[marathiKey]);
                }

                if (value === '') {
                    setPreviewStudent(prev => prev ? ({
                        ...prev,
                        [marathiKey]: '',
                        lingual_details: { ...(prev as any).lingual_details || {}, [marathiKey]: '' }
                    }) : null);
                } else if (value.endsWith(' ')) {
                    handlePreviewTransliteration(value, marathiKey, isBilingualDynamic);
                } else {
                    previewTransliterationTimerRef.current[marathiKey] = setTimeout(() => {
                        handlePreviewTransliteration(value, marathiKey, isBilingualDynamic);
                    }, 2000);
                }
            }
        }
    };

    const handlePreviewLingualChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        if (previewStudent) {
            setPreviewStudent(prev => prev ? ({
                ...prev,
                lingual_details: {
                    ...(prev as any).lingual_details || {},
                    [name]: value
                }
            }) : null);
        }
    };

    // Auto-update preview when previewStudent or capturedPhoto changes (debounce to prevent lag)
    React.useEffect(() => {
        if (!isPreviewModalActive || !previewStudent) return;

        const timer = setTimeout(() => {
            triggerPreviewGeneration(previewType, previewStudent, capturedPhoto, activeTemplate);
        }, 2000); // 2000ms (2 seconds) debounce to prevent immediate loading during typing

        return () => clearTimeout(timer);
    }, [previewStudent, capturedPhoto]);

    const handleUpdateAndPreview = async () => {
        if (!previewStudent) return;
        setIsPreviewUpdating(true);
        try {
            if (previewType === 'idcard_teacher') {
                const id = (previewStudent as Teacher).id;
                if (id) {
                    await schoolFormService.updateTeacher(id, {
                        full_name: previewStudent.full_name,
                        designation: (previewStudent as Teacher).designation,
                        dob: (previewStudent as Teacher).dob,
                        mobile_number: (previewStudent as Teacher).mobile_number,
                        address: (previewStudent as Teacher).address
                    });
                }
                toast.success('Teacher details updated successfully');
            } else {
                const numericId = (previewStudent as any).numeric_id;
                if (numericId) {
                    await schoolFormService.updateStudentInstitutionalDetails(numericId, previewStudent as AdmissionPayload);
                }
                // Save/update TC record if previewing Transfer Certificate
                if (previewType === 'leaving' && schoolId) {
                    const targetStudentId = (previewStudent as any).student_id || (previewStudent as any).alphanumeric_id || (previewStudent as any).id || (previewStudent as any).numeric_id;
                    if (targetStudentId) {
                        await schoolFormService.saveTransferCertificateRecord(
                            schoolId,
                            String(targetStudentId),
                            previewStudent as AdmissionPayload
                        );
                        fetchGeneratedTCs();
                    }
                }

                toast.success('Student details updated successfully');
            }
            fetchData(); // Refresh list background
            await triggerPreviewGeneration(previewType, previewStudent, capturedPhoto, activeTemplate);
        } catch (error) {
            toast.error(previewType === 'idcard_teacher' ? 'Failed to update teacher details' : 'Failed to update student details');
        } finally {
            setIsPreviewUpdating(false);
        }
    };

    const handleDownloadDynamicPdf = async () => {
        if (!previewStudent || !activeTemplate) return;
        setIsPreviewUpdating(true);
        try {
            let serialNumber: number | undefined;
            if ((previewStudent as any).numeric_id) {
                const logRes = await schoolFormService.logDocumentGeneration((previewStudent as any).id || (previewStudent as any).numeric_id, previewType);
                serialNumber = logRes?.serial_number || documentStats[previewType]?.latest_serial || documentStats[previewType]?.next_serial;
            }

            const effectiveSerial = (previewStudent as any).sl_no?.toString().trim()
                ? (isNaN(Number((previewStudent as any).sl_no)) ? undefined : Number((previewStudent as any).sl_no))
                : serialNumber;

            // Convert school logo to base64 for Puppeteer rendering
            const logoPath = schoolDetails?.logo_image_name
                ? `/school-logos/${schoolDetails.logo_image_name}`
                : '/school-logos/school_logo.png';
            const schoolLogoBase64 = await schoolFormService.convertAssetToBase64(logoPath);

            const dataToRender = {
                ...previewStudent,
                serial_number: effectiveSerial ?? serialNumber,
                school: schoolDetails,
                student_photo: capturedPhoto || (previewStudent as any).student_photo || '/placeholder_student.png',
                school_logo_base64: schoolLogoBase64
            };
            const renderedHtml = schoolFormService.renderHtmlTemplate(activeTemplate.html_content, dataToRender);
            const url = await schoolFormService.generateHighQualityPdf(renderedHtml, activeTemplate.page_size);

            if (previewType === 'leaving' && schoolId) {
                const targetStudentId = (previewStudent as any).student_id || (previewStudent as any).alphanumeric_id || (previewStudent as any).id || (previewStudent as any).numeric_id;
                if (targetStudentId) {
                    try {
                        const savedTc = await schoolFormService.saveTransferCertificateRecord(
                            schoolId,
                            String(targetStudentId),
                            previewStudent as AdmissionPayload,
                            effectiveSerial ?? serialNumber
                        );
                        if (savedTc?.sl_no) {
                            setPreviewStudent(prev => prev ? ({ ...prev, sl_no: savedTc.sl_no }) : null);
                        }
                        fetchGeneratedTCs();
                    } catch (saveErr) {
                        console.error('Error saving Transfer Certificate record:', saveErr);
                        toast.error('Failed to save Transfer Certificate details');
                    }
                }
            }

            if (url) {
                const link = document.createElement('a');
                link.href = url;
                link.download = `${previewStudent.full_name}_${activeTemplate.template_name}.pdf`;
                link.click();
                toast.success('PDF downloaded successfully');
            }
            if ((previewStudent as any).numeric_id) {
                const stats = await schoolFormService.getStudentDocumentStats((previewStudent as any).id || (previewStudent as any).numeric_id);
                setDocumentStats(stats);
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to generate PDF for download');
        } finally {
            setIsPreviewUpdating(false);
        }
    };

    const handleDownloadStaticPdf = async () => {
        if (!previewStudent) return;
        setIsPreviewUpdating(true);
        try {
            let serialNumber: number | undefined;
            if ((previewStudent as any).numeric_id) {
                const logRes = await schoolFormService.logDocumentGeneration((previewStudent as any).id || (previewStudent as any).numeric_id, previewType);
                serialNumber = logRes?.serial_number || documentStats[previewType]?.latest_serial || documentStats[previewType]?.next_serial;
            }

            const effectiveSerial = (previewStudent as any).sl_no?.toString().trim()
                ? (isNaN(Number((previewStudent as any).sl_no)) ? undefined : Number((previewStudent as any).sl_no))
                : serialNumber;

            let url: string | null = '';
            if (previewType === 'bonafide') {
                url = await schoolFormService.generateBonafideCertificatePdf(schoolDetails!, previewStudent as AdmissionPayload, serialNumber);
            } else if (previewType === 'leaving') {
                url = await schoolFormService.generateTransferCertificatePdf(schoolDetails!, previewStudent as AdmissionPayload, effectiveSerial ?? serialNumber);

                // Save TC details to DB when downloading Transfer Certificate
                if (schoolId) {
                    const targetStudentId = (previewStudent as any).student_id || (previewStudent as any).alphanumeric_id || (previewStudent as any).id || (previewStudent as any).numeric_id;
                    if (targetStudentId) {
                        try {
                            const savedTc = await schoolFormService.saveTransferCertificateRecord(
                                schoolId,
                                String(targetStudentId),
                                previewStudent as AdmissionPayload,
                                effectiveSerial ?? serialNumber
                            );
                            if (savedTc?.sl_no) {
                                setPreviewStudent(prev => prev ? ({ ...prev, sl_no: savedTc.sl_no }) : null);
                            }
                            fetchGeneratedTCs();
                        } catch (saveErr) {
                            console.error('Error saving Transfer Certificate record:', saveErr);
                            toast.error('Failed to save Transfer Certificate details');
                        }
                    }
                }
            } else if (previewType === 'attendance') {
                url = await schoolFormService.generateAttendanceCertificatePdf(schoolDetails!, previewStudent as AdmissionPayload, (previewStudent as any).attendance_percentage);
            } else if (previewType === 'idcard') {
                url = await schoolFormService.generateIdCardImageJpeg(schoolDetails!, previewStudent as AdmissionPayload, capturedPhoto);
            } else if (previewType === 'idcard_teacher') {
                url = await schoolFormService.generateIdCardTeacher(schoolDetails!, previewStudent as Teacher, capturedPhoto);
            } else if (previewType === 'general_register') {
                url = await schoolFormService.generateGeneralRegisterPdf(schoolDetails!, previewStudent as AdmissionPayload);
            } else if (previewType === 'admission_form') {
                url = await schoolFormService.generateAdmissionPdf(schoolDetails!, previewStudent as AdmissionPayload);
            }

            if (url) {
                const link = document.createElement('a');
                link.href = url;
                link.download = downloadFileName;
                link.click();
                toast.success('Document downloaded successfully');
            }

            if ((previewStudent as any).numeric_id) {
                const stats = await schoolFormService.getStudentDocumentStats((previewStudent as any).id || (previewStudent as any).numeric_id);
                setDocumentStats(stats);
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || `Failed to download ${previewType}`);
        } finally {
            setIsPreviewUpdating(false);
        }
    };

    const onCropComplete = (_croppedArea: Area, croppedAreaPixels: Area) => {
        setCroppedAreaPixels(croppedAreaPixels);
    };

    const handleSaveCrop = async () => {
        if (!tempImage || !croppedAreaPixels) return;
        setIsCropping(true);
        try {
            const croppedImage = await getCroppedImg(tempImage, croppedAreaPixels);
            setCapturedPhoto(croppedImage);
            setIsCropModalOpen(false);
            setTempImage(null);
            toast.success('Photo cropped successfully');
            // Immediately regenerate preview with the new cropped photo
            if (previewStudent) {
                await triggerPreviewGeneration(previewType, previewStudent, croppedImage, activeTemplate);
            }
        } catch (e) {
            toast.error('Failed to crop image');
            console.error(e);
        } finally {
            setIsCropping(false);
        }
    };

    const startCamera = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: 'user',
                    width: { ideal: 1280 },
                    height: { ideal: 960 }
                }
            });
            streamRef.current = stream;
            setIsCameraActive(true);
        } catch (err) {
            toast.error('Could not access camera. Please check permissions.');
        }
    };

    const stopCamera = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
        setIsCameraActive(false);
    };

    const captureFromCamera = () => {
        if (!videoRef.current) return;
        const canvas = document.createElement('canvas');
        canvas.width = videoRef.current.videoWidth;
        canvas.height = videoRef.current.videoHeight;
        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.drawImage(videoRef.current, 0, 0);
            const dataUrl = canvas.toDataURL('image/png');
            setTempImage(dataUrl);
            setIsCropModalOpen(true);
            stopCamera();
        }
    };

    const handlePhotoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            setTempImage(reader.result as string);
            setIsCropModalOpen(true);
            stopCamera();
        };
        reader.readAsDataURL(file);
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files[0]) {
            setSelectedFile(event.target.files[0]);
        } else {
            setSelectedFile(null);
        }
    };

    const handleFileUpload = async () => {
        if (!selectedFile) {
            toast.error('Please select a file to upload.');
            return;
        }

        setUploading(true);
        setLastUploadResult(null);
        try {
            const response = await schoolFormService.bulkUploadStudents(selectedFile);
            setLastUploadResult({
                successCount: response.successCount || 0,
                skipCount: response.skipCount || 0,
                message: response.message
            });
            // toast.success(response.message || 'Student data uploaded successfully!'); // Removed as per request
            setSelectedFile(null);
            fetchData(); // Refresh student list
        } catch (error: any) {
            toast.error(error.message || 'Failed to upload student data.');
            console.error('Upload error:', error);
        } finally {
            setUploading(false);
        }
    };

    const filteredStudents = students.filter(s => {
        const matchesSearch = s.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (s as any).alphanumeric_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            s.student_id?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStandard = selectedStandard === 'All' || s.current_standard === selectedStandard;

        let matchesStatus = true;
        if (selectedStatus === 'Passed Out') matchesStatus = (s as any).is_passedout === 'Y';
        else if (selectedStatus === 'Transferred') matchesStatus = (s as any).is_transfered === 'Y';
        else if (selectedStatus === 'Active') matchesStatus = (s as any).is_passedout !== 'Y' && (s as any).is_transfered !== 'Y';

        return matchesSearch && matchesStandard && matchesStatus;
    });

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, selectedStandard, activeTab]);

    useEffect(() => {
        setSelectedStandard('All');
    }, [activeTab]);

    const totalPages = Math.ceil(filteredStudents.length / ITEMS_PER_PAGE);
    const paginatedStudents = filteredStudents.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    );

    const PaginationControls = () => {
        if (totalPages <= 1) return null;
        return (
            <div className="flex items-center justify-between px-8 py-4 border-t border-slate-50 bg-slate-50/30">
                <span className="text-sm text-slate-500 font-medium">
                    Showing <span className="font-bold text-slate-800">{(currentPage - 1) * ITEMS_PER_PAGE + 1}</span> to <span className="font-bold text-slate-800">{Math.min(currentPage * ITEMS_PER_PAGE, filteredStudents.length)}</span> of <span className="font-bold text-slate-800">{filteredStudents.length}</span> entries
                </span>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                        disabled={currentPage === 1}
                        className="px-4 py-2 text-sm font-bold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 shadow-sm"
                    >
                        Previous
                    </button>
                    <div className="flex items-center gap-1">
                        {Array.from({ length: totalPages }, (_, i) => i + 1)
                            .filter(page => {
                                // Show first, last, current, and pages around current
                                if (page === 1 || page === totalPages) return true;
                                if (Math.abs(page - currentPage) <= 1) return true;
                                return false;
                            })
                            .map((page, index, array) => {
                                if (index > 0 && array[index - 1] !== page - 1) {
                                    return (
                                        <React.Fragment key={`ellipsis-${page}`}>
                                            <span className="px-2 text-slate-400">...</span>
                                            <button
                                                onClick={() => setCurrentPage(page)}
                                                className={`w-9 h-9 flex items-center justify-center text-sm font-bold rounded-xl transition-all ${currentPage === page
                                                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100'
                                                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                                                    }`}
                                            >
                                                {page}
                                            </button>
                                        </React.Fragment>
                                    );
                                }
                                return (
                                    <button
                                        key={page}
                                        onClick={() => setCurrentPage(page)}
                                        className={`w-9 h-9 flex items-center justify-center text-sm font-bold rounded-xl transition-all ${currentPage === page
                                            ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100'
                                            : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                                            }`}
                                    >
                                        {page}
                                    </button>
                                );
                            })}
                    </div>
                    <button
                        onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                        disabled={currentPage === totalPages}
                        className="px-4 py-2 text-sm font-bold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 shadow-sm"
                    >
                        Next
                    </button>
                </div>
            </div>
        );
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center">
                <Loader2 className="animate-spin text-indigo-600" size={40} />
            </div>
        );
    }

    const renderMainContent = () => {
        if (activeTab === 'dashboard') {
            return (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {/* Stats */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-5">
                            <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                                <Users size={28} />
                            </div>
                            <div>
                                <p className="text-indigo-600 font-bold text-[10px] tracking-wider uppercase mb-1">Total Students</p>
                                <h3 className="text-3xl font-black text-slate-900">{students.length}</h3>
                            </div>
                        </div>
                        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-5">
                            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                                <GraduationCap size={28} />
                            </div>
                            <div>
                                <p className="text-emerald-600 font-bold text-[10px] tracking-wider uppercase mb-1">Active Classes</p>
                                <h3 className="text-3xl font-black text-slate-900">{new Set(students.map(s => s.current_standard || s.grade_admission_desired).filter(Boolean)).size}</h3>
                            </div>
                        </div>
                        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-5">
                            <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                                <LayoutDashboard size={28} />
                            </div>
                            <div>
                                <p className="text-amber-600 font-bold text-[10px] tracking-wider uppercase mb-1">Pending Updates</p>
                                <h3 className="text-3xl font-black text-slate-900">
                                    {students.filter(s => !s.grn).length}
                                </h3>
                            </div>
                        </div>
                    </div>

                    {/* Table Container */}
                    <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
                        <div className="p-8 border-b border-slate-50 flex flex-col lg:row sm:flex-row sm:items-center justify-between gap-6">
                            <div>
                                <h2 className="text-xl font-bold text-indigo-600 flex items-center gap-3">
                                    STUDENT INFORMATION
                                    <span className="bg-red-50 text-red-600 text-[10px] px-2.5 py-1 rounded-full font-black uppercase tracking-wider">Live</span>
                                </h2>
                                <p className="text-slate-400 text-sm mt-1">Manage institutional records and tracking</p>
                            </div>
                            <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
                                <div className="relative group w-full sm:w-48">
                                    <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={18} />
                                    <select
                                        value={selectedStatus}
                                        onChange={(e) => setSelectedStatus(e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-bold text-slate-600 appearance-none cursor-pointer"
                                    >
                                        <option value="All">All Status</option>
                                        <option value="Active">Active</option>
                                        <option value="Passed Out">Passed Out</option>
                                        <option value="Transferred">Transferred</option>
                                    </select>
                                </div>
                                <div className="relative group w-full sm:w-48">
                                    <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={18} />
                                    <select
                                        value={selectedStandard}
                                        onChange={(e) => setSelectedStandard(e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-bold text-slate-600 appearance-none cursor-pointer"
                                    >
                                        <option value="All">All Standards</option>
                                        {STANDARDS.map(std => (
                                            <option key={std} value={std}>{std}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="relative group w-full sm:w-80">
                                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={18} />
                                    <input
                                        type="text"
                                        placeholder="Search by name or ID..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50/50 text-indigo-600 text-[10px] font-black tracking-[0.1em] uppercase">
                                    <tr>
                                        <th className="px-8 py-5">Register ID</th>
                                        <th className="px-8 py-5">Student Information</th>
                                        <th className="px-8 py-5">Academic Level</th>
                                        <th className="px-8 py-5">Admission Date</th>
                                        {/* <th className="px-8 py-5">Institutional Status</th> */}
                                        <th className="px-8 py-5">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {paginatedStudents.map((student) => (
                                        <tr key={(student as any).id} className="hover:bg-slate-50/30 transition-all group">
                                            <td className="px-8 py-6">
                                                <span className="font-bold text-slate-900 text-sm">{(student as any).alphanumeric_id}</span>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="flex flex-col">
                                                    <span className="font-bold text-slate-700 text-sm">{student.full_name}</span>
                                                    <span className="text-slate-400 text-[11px] font-bold uppercase tracking-wider mt-0.5">{student.gender}</span>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 text-[11px] font-black tracking-tight">
                                                    <GraduationCap size={14} />
                                                    {student.current_standard}
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="flex flex-col">
                                                    <span className="text-slate-700 text-sm font-bold">
                                                        {student.admission_date || (student.createdAt ? new Date(student.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—')}
                                                    </span>
                                                    <span className="text-slate-400 text-[10px] font-medium uppercase tracking-wider">Confirmed</span>
                                                </div>
                                            </td>
                                            {/* <td className="px-8 py-6">
                                                <StatusBadge value={student.grn} />
                                            </td> */}
                                            <td className="px-8 py-6">
                                                <button
                                                    onClick={() => openEditModal(student)}
                                                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white border border-slate-200 text-indigo-600 hover:border-indigo-600 hover:bg-indigo-50 transition-all font-bold text-xs shadow-sm shadow-slate-100"
                                                >
                                                    <Edit3 size={14} />
                                                    View & Edit
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <PaginationControls />
                    </div>
                </div >
            );
        }

        if (activeTab === 'certificates') {
            return (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
                        <div className="p-8 border-b border-slate-50">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8">
                                <div>
                                    <h2 className="text-xl font-bold text-indigo-600 gap-3">CERTIFICATE MANAGEMENT</h2>
                                    <p className="text-slate-400 text-sm mt-1">Manage and generate digital certifications</p>
                                </div>
                                <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
                                    <div className="relative group w-full sm:w-48">
                                        <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={18} />
                                        <select
                                            value={selectedStatus}
                                            onChange={(e) => setSelectedStatus(e.target.value)}
                                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-bold text-slate-600 appearance-none cursor-pointer"
                                        >
                                            <option value="All">All Status</option>
                                            <option value="Active">Active</option>
                                            <option value="Passed Out">Passed Out</option>
                                            <option value="Transferred">Transferred</option>
                                        </select>
                                    </div>
                                    <div className="relative group w-full sm:w-48">
                                        <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={18} />
                                        <select
                                            value={selectedStandard}
                                            onChange={(e) => setSelectedStandard(e.target.value)}
                                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-bold text-slate-600 appearance-none cursor-pointer"
                                        >
                                            <option value="All">All Standards</option>
                                            {STANDARDS.map(std => (
                                                <option key={std} value={std}>{std}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="relative group w-full sm:w-80">
                                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={18} />
                                        <input
                                            type="text"
                                            placeholder="Search by name or ID..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Sub Tabs */}
                            <div className="flex items-center gap-1 bg-slate-50 p-1.5 rounded-2xl w-fit">
                                <button
                                    onClick={() => setCertificateSubTab('bonafide')}
                                    className={`px-6 py-2.5 rounded-xl text-xs font-black tracking-wider uppercase transition-all ${certificateSubTab === 'bonafide'
                                        ? 'bg-white text-indigo-600 shadow-sm border border-slate-100'
                                        : 'text-slate-400 hover:text-slate-600'
                                        }`}
                                >
                                    Bonafide Certificate
                                </button>
                                <button
                                    onClick={() => setCertificateSubTab('leaving')}
                                    className={`px-6 py-2.5 rounded-xl text-xs font-black tracking-wider uppercase transition-all ${certificateSubTab === 'leaving'
                                        ? 'bg-white text-indigo-600 shadow-sm border border-slate-100'
                                        : 'text-slate-400 hover:text-slate-600'
                                        }`}
                                >
                                    Transfer Certificate
                                </button>
                                <button
                                    onClick={() => setCertificateSubTab('idcard')}
                                    className={`px-6 py-2.5 rounded-xl text-xs font-black tracking-wider uppercase transition-all ${certificateSubTab === 'idcard'
                                        ? 'bg-white text-indigo-600 shadow-sm border border-slate-100'
                                        : 'text-slate-400 hover:text-slate-600'
                                        }`}
                                >
                                    ID Card
                                </button>
                                <button
                                    onClick={() => setCertificateSubTab('idcard_teacher')}
                                    className={`px-6 py-2.5 rounded-xl text-xs font-black tracking-wider uppercase transition-all ${certificateSubTab === 'idcard_teacher'
                                        ? 'bg-white text-indigo-600 shadow-sm border border-slate-100'
                                        : 'text-slate-400 hover:text-slate-600'
                                        }`}
                                >
                                    Teacher ID Card
                                </button>
                                <button
                                    onClick={() => setCertificateSubTab('attendance')}
                                    className={`px-6 py-2.5 rounded-xl text-xs font-black tracking-wider uppercase transition-all ${certificateSubTab === 'attendance'
                                        ? 'bg-white text-indigo-600 shadow-sm border border-slate-100'
                                        : 'text-slate-400 hover:text-slate-600'
                                        }`}
                                >
                                    Attendance
                                </button>
                                <button
                                    onClick={() => setCertificateSubTab('general_register')}
                                    className={`px-6 py-2.5 rounded-xl text-xs font-black tracking-wider uppercase transition-all ${certificateSubTab === 'general_register'
                                        ? 'bg-white text-indigo-600 shadow-sm border border-slate-100'
                                        : 'text-slate-400 hover:text-slate-600'
                                        }`}
                                >
                                    General Register
                                </button>
                                <button
                                    onClick={() => setCertificateSubTab('admission_form')}
                                    className={`px-6 py-2.5 rounded-xl text-xs font-black tracking-wider uppercase transition-all ${certificateSubTab === 'admission_form'
                                        ? 'bg-white text-indigo-600 shadow-sm border border-slate-100'
                                        : 'text-slate-400 hover:text-slate-600'
                                        }`}
                                >
                                    Admission Form
                                </button>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-indigo-50/50 text-indigo-600 text-[10px] font-black tracking-[0.1em] uppercase">
                                    <tr>
                                        {certificateSubTab === 'idcard_teacher' ? (
                                            <>
                                                <th className="px-8 py-5">Teacher Name</th>
                                                <th className="px-8 py-5">Designation</th>
                                                <th className="px-8 py-5">Contact</th>
                                            </>
                                        ) : (
                                            <>
                                                <th className="px-8 py-5">Register ID</th>
                                                <th className="px-8 py-5">Student Name</th>
                                                <th className="px-8 py-5">Academic Info</th>
                                            </>
                                        )}
                                        <th className="px-8 py-5 text-center">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {certificateSubTab === 'idcard_teacher' ? (
                                        teachers.map((teacher) => (
                                            <tr key={teacher.id} className="hover:bg-slate-50/30 transition-all group">
                                                <td className="px-8 py-6 font-bold text-slate-700 text-sm">
                                                    {teacher.full_name}
                                                </td>
                                                <td className="px-8 py-6">
                                                    <span className="text-slate-500 text-xs font-bold">{teacher.designation || 'N/A'}</span>
                                                </td>
                                                <td className="px-8 py-6">
                                                    <span className="text-slate-500 text-xs font-bold">{teacher.mobile_number || 'N/A'}</span>
                                                </td>
                                                <td className="px-8 py-6 text-center">
                                                    <button
                                                        onClick={() => openUnifiedPreview(certificateSubTab, teacher as any)}
                                                        className={`px-6 py-2.5 rounded-xl transition-all font-black text-[10px] uppercase tracking-widest border border-slate-200 hover:border-indigo-600 hover:bg-indigo-50 hover:text-indigo-600 shadow-sm`}
                                                    >
                                                        Preview & Download
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        paginatedStudents.map((student) => (
                                            <tr key={(student as any).id} className="hover:bg-slate-50/30 transition-all group">
                                                <td className="px-8 py-6">
                                                    <span className="font-bold text-slate-900 text-sm">{(student as any).alphanumeric_id}</span>
                                                </td>
                                                <td className="px-8 py-6 font-bold text-slate-700 text-sm">
                                                    {student.full_name}
                                                </td>
                                                <td className="px-8 py-6">
                                                    <div className="flex flex-col gap-1">
                                                        <span className="text-slate-500 text-xs font-bold">{student.current_standard || student.grade_admission_desired}</span>
                                                        <span className="text-slate-400 text-[10px] font-medium tracking-wide uppercase">Roll No: {student.current_roll_number || 'N/A'}</span>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-6 text-center">
                                                    <button
                                                        onClick={() => openUnifiedPreview(certificateSubTab, student)}
                                                        className={`px-6 py-2.5 rounded-xl transition-all font-black text-[10px] uppercase tracking-widest border border-slate-200 hover:border-indigo-600 hover:bg-indigo-50 hover:text-indigo-600 shadow-sm`}
                                                    >
                                                        Preview & Download
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                        {certificateSubTab !== 'idcard_teacher' && <PaginationControls />}
                    </div>
                </div>
            );
        }

        if (activeTab === 'transfer_certificates') {
            const filteredTCs = generatedTCs.filter(tc => {
                if (!tcSearchTerm) return true;
                const query = tcSearchTerm.toLowerCase();
                return (
                    tc.full_name?.toLowerCase().includes(query) ||
                    tc.student_id?.toLowerCase().includes(query) ||
                    tc.sl_no?.toLowerCase().includes(query) ||
                    tc.tc_number?.toLowerCase().includes(query) ||
                    tc.admission_no?.toLowerCase().includes(query)
                );
            });

            return (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {/* Summary Card */}
                    {/* <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-5">
                            <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
                                <FileText size={28} />
                            </div>
                            <div>
                                <p className="text-rose-600 font-bold text-[10px] tracking-wider uppercase mb-1">Generated Transfer Certificates</p>
                                <h3 className="text-3xl font-black text-slate-900">{tcTotalCount || generatedTCs.length}</h3>
                            </div>
                        </div>
                        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-5 lg:col-span-2">
                            <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                                <School size={28} />
                            </div>
                            <div>
                                <p className="text-indigo-600 font-bold text-[10px] tracking-wider uppercase mb-1">Institutional TC Vault</p>
                                <h4 className="text-base font-bold text-slate-900">{schoolDetails?.name || 'School Records'}</h4>
                                <p className="text-slate-400 text-xs">All issued Transfer Certificates are saved against School ID &amp; Student ID.</p>
                            </div>
                        </div>
                    </div>
                    */}
                    {/* Table Container */}
                    <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
                        <div className="p-8 border-b border-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                            <div>
                                <h2 className="text-xl font-bold text-indigo-600 flex items-center gap-3">
                                    TRANSFER CERTIFICATES
                                    <span className="bg-rose-50 text-rose-600 text-[12px] px-2.5 py-1 rounded-full font-black uppercase tracking-wider">
                                        Number OF TC Generated ({tcTotalCount || generatedTCs.length})
                                    </span>

                                </h2>
                                <p className="text-slate-400 text-sm mt-1">Following students have been issued Transfer Certificates</p>
                            </div>
                            <div className="relative group w-full sm:w-80">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={18} />
                                <input
                                    type="text"
                                    placeholder="Search by student name, ID, or TC no..."
                                    value={tcSearchTerm}
                                    onChange={(e) => setTcSearchTerm(e.target.value)}
                                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                                />
                            </div>
                        </div>

                        {tcLoading ? (
                            <div className="p-16 flex flex-col items-center justify-center gap-3">
                                <Loader2 className="animate-spin text-indigo-600" size={36} />
                                <p className="text-slate-500 font-bold text-sm">Fetching Transfer Certificates...</p>
                            </div>
                        ) : filteredTCs.length === 0 ? (
                            <div className="p-16 text-center space-y-4">
                                <div className="w-16 h-16 rounded-full bg-slate-50 text-slate-400 flex items-center justify-center mx-auto">
                                    <FileText size={32} />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-slate-700">No Transfer Certificates Found</h3>
                                    <p className="text-slate-400 text-sm mt-1">No generated Transfer Certificates match your current search criteria.</p>
                                </div>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead className="bg-slate-50/50 text-indigo-600 text-[10px] font-black tracking-[0.1em] uppercase">
                                        <tr>
                                            <th className="px-8 py-5">TC Number</th>
                                            <th className="px-8 py-5">Student Name</th>
                                            <th className="px-8 py-5">Student ID</th>
                                            <th className="px-8 py-5">Issue Date</th>
                                            <th className="px-8 py-5">Generated Date</th>
                                            {/* <th className="px-8 py-5 text-center">Action</th>*/}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50">
                                        {filteredTCs.map((tc) => (
                                            <tr key={tc.id || `${tc.student_id}-${tc.sl_no}`} className="hover:bg-slate-50/30 transition-all group">
                                                <td className="px-8 py-6">
                                                    <span className="font-bold text-slate-900 text-sm">{tc.sl_no || tc.tc_number || 'N/A'}</span>
                                                </td>
                                                <td className="px-8 py-6">
                                                    <div className="flex flex-col">
                                                        <span className="font-bold text-slate-800 text-sm">{tc.full_name}</span>
                                                        <span className="text-slate-400 text-[11px] font-medium mt-0.5">Class: {tc.current_standard || '—'}</span>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-6">
                                                    <span className="font-semibold text-slate-700 text-sm">{tc.student_id || tc.admission_no || '—'}</span>
                                                </td>
                                                <td className="px-8 py-6">
                                                    <span className="text-slate-700 text-sm font-bold">{tc.issue_date || '—'}</span>
                                                </td>
                                                <td className="px-8 py-6">
                                                    <span className="text-slate-500 text-sm font-medium">
                                                        {tc.createdAt ? new Date(tc.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                                                    </span>
                                                </td>
                                                {/*<td className="px-8 py-6 text-center">
                                                    <button
                                                        onClick={() => {
                                                            openUnifiedPreview('leaving', tc as any);
                                                        }}
                                                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 hover:bg-indigo-600 hover:text-white transition-all font-bold text-xs shadow-sm"
                                                    >
                                                        <Eye size={14} />
                                                        View / Print TC
                                                    </button>
                                                </td>*/}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            );
        }

        if (activeTab === 'student_onboard') {
            return (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-8">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-12">
                            <div>
                                <h2 className="text-xl font-bold text-indigo-600 gap-3">Bulk Student Onboarding</h2>
                                <p className="text-slate-500 font-medium mt-2">Efficiently import existing student records using our standardized template.</p>
                            </div>
                            <div className="flex flex-col sm:flex-row gap-4">
                                <button
                                    onClick={() => {
                                        setNewStudent({});
                                        setIsAddModalOpen(true);
                                    }}
                                    className="inline-flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-indigo-600 text-white font-bold text-sm hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100"
                                >
                                    <Plus size={18} />
                                    Insert Student Details
                                </button>
                                <button
                                    onClick={() => schoolFormService.generateSampleXlsx(schoolDetails?.school_language?.toLowerCase() === 'marathi')}
                                    className="inline-flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-slate-50 text-slate-700 font-bold text-sm hover:bg-slate-100 transition-all border border-slate-200 shadow-sm"
                                >
                                    <FileDown size={18} />
                                    Download Master Template
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
                            {lastUploadResult ? (
                                <div className="xl:col-span-12">
                                    <div className="p-12 rounded-[40px] bg-white border border-slate-100 shadow-xl shadow-slate-200/20 animate-in zoom-in slide-in-from-top-4 duration-500 max-w-3xl mx-auto">
                                        <div className="flex items-center gap-6 mb-10">
                                            <div className="w-20 h-20 rounded-[28px] bg-emerald-50 text-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-50">
                                                <Check size={40} />
                                            </div>
                                            <div>
                                                <h4 className="text-2xl font-black text-slate-900 leading-tight">Upload Successful</h4>
                                                <p className="text-slate-400 text-xs font-black uppercase tracking-widest mt-1">Import Summary</p>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-6 mb-8">
                                            <div className="p-8 rounded-3xl bg-emerald-50/50 border border-emerald-100/50">
                                                <p className="text-xs font-black text-emerald-600 uppercase tracking-wider mb-2">Successfully Imported</p>
                                                <p className="text-4xl font-black text-emerald-700">{lastUploadResult.successCount} <span className="text-sm font-bold text-emerald-600/60 uppercase">Records</span></p>
                                            </div>
                                            <div className="p-8 rounded-3xl bg-amber-50/50 border border-amber-100/50">
                                                <p className="text-xs font-black text-amber-600 uppercase tracking-wider mb-2">Skipped (Duplicates)</p>
                                                <p className="text-4xl font-black text-amber-700">{lastUploadResult.skipCount} <span className="text-sm font-bold text-amber-700/60 uppercase">Duplicates</span></p>
                                            </div>
                                        </div>

                                        <div className="flex items-start gap-4 p-6 rounded-2xl bg-slate-50 text-slate-600 text-sm font-semibold leading-relaxed mb-10">
                                            <Info size={20} className="shrink-0 text-indigo-400" />
                                            <p>{lastUploadResult.message}</p>
                                        </div>

                                        <button
                                            onClick={() => setLastUploadResult(null)}
                                            className="w-full py-5 rounded-2xl bg-indigo-600 text-white text-sm font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 flex items-center justify-center gap-3"
                                        >
                                            <ArrowLeft size={18} />
                                            Back to Upload Again
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <div className="xl:col-span-7">
                                        <div className="relative group">
                                            <label className={`flex flex-col items-center justify-center w-full h-[400px] border-2 border-dashed rounded-[40px] cursor-pointer transition-all duration-500 overflow-hidden ${selectedFile
                                                ? 'border-emerald-200 bg-emerald-50/20'
                                                : 'border-slate-200 bg-slate-50/30 hover:bg-indigo-50/30 hover:border-indigo-300'
                                                }`}>
                                                <div className="flex flex-col items-center justify-center p-10 text-center">
                                                    {uploading ? (
                                                        <div className="flex flex-col items-center">
                                                            <div className="w-24 h-24 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin mb-6" />
                                                            <p className="text-xl font-bold text-slate-800">Processing records...</p>
                                                            <p className="text-sm text-slate-500 mt-2 font-medium">Please do not close this window</p>
                                                        </div>
                                                    ) : selectedFile ? (
                                                        <div className="flex flex-col items-center animate-in zoom-in duration-300">
                                                            <div className="w-24 h-24 rounded-3xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-6 shadow-xl shadow-emerald-100">
                                                                <FileSpreadsheet size={44} />
                                                            </div>
                                                            <p className="text-xl font-black text-slate-800 mb-2 truncate max-w-sm">{selectedFile.name}</p>
                                                            <p className="text-sm text-slate-500 font-bold uppercase tracking-widest bg-emerald-50 px-3 py-1 rounded-full">File Selected</p>

                                                            <div className="flex gap-4 mt-10">
                                                                <button
                                                                    onClick={(e) => {
                                                                        e.preventDefault();
                                                                        handleFileUpload();
                                                                    }}
                                                                    className="px-10 py-4 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 flex items-center justify-center gap-3"
                                                                >
                                                                    <Upload size={20} />
                                                                    Start Upload
                                                                </button>
                                                                <button
                                                                    onClick={(e) => {
                                                                        e.preventDefault();
                                                                        setSelectedFile(null);
                                                                    }}
                                                                    className="px-8 py-4 bg-white border border-slate-200 text-slate-400 font-bold rounded-2xl hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition-all"
                                                                >
                                                                    Cancel
                                                                </button>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <div className="flex flex-col items-center">
                                                            <div className="w-24 h-24 rounded-3xl bg-white shadow-2xl shadow-slate-200/50 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500">
                                                                <Upload className="text-indigo-600" size={36} />
                                                            </div>
                                                            <p className="text-2xl font-black text-slate-800 mb-2">Drag & Drop Excel File</p>
                                                            <p className="text-slate-400 font-medium">Supported formats: .xlsx, .xls</p>
                                                            <div className="mt-8 flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-indigo-50 text-indigo-700 text-[10px] font-black uppercase tracking-widest">
                                                                <Info size={14} />
                                                                Max file size: 10MB
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                                <input
                                                    type="file"
                                                    className="hidden"
                                                    accept=".xlsx, .xls"
                                                    onChange={handleFileChange}
                                                    disabled={uploading}
                                                />
                                            </label>
                                        </div>
                                    </div>

                                    <div className="xl:col-span-5 space-y-8">
                                        <div className="p-8 rounded-[32px] bg-indigo-50/50 border border-indigo-100/50">
                                            <div className="flex items-center gap-3 mb-6">
                                                <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-100">
                                                    <Info size={20} />
                                                </div>
                                                <span className="font-black text-slate-900">Import Guidelines</span>
                                            </div>
                                            <ul className="space-y-5">
                                                {[
                                                    'Download and use our provided Master Template for data consistency.',
                                                    'Ensure Aadhaar numbers are 12 digits without spaces or special characters.',
                                                    'Dates must follow the DD/MM/YYYY format strictly.',
                                                    'Required fields: Full Name, Aadhaar, DOB, and Gender.',
                                                    'Do not modify or rearrange the template header columns.',
                                                    'Values for "Gender", "Religion", and "Category" should match dashboard options.'
                                                ].map((text, i) => (
                                                    <li key={i} className="flex gap-4 text-sm text-slate-600 leading-relaxed font-semibold">
                                                        <span className="flex-shrink-0 w-6 h-6 rounded-lg bg-white flex items-center justify-center text-[10px] font-black text-indigo-600 border border-indigo-100">
                                                            {i + 1}
                                                        </span>
                                                        {text}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        <div className="p-8 rounded-[32px] bg-amber-50/50 border border-amber-100/50 flex gap-5">
                                            <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center shrink-0 shadow-sm">
                                                <AlertCircle className="text-amber-500" size={24} />
                                            </div>
                                            <div>
                                                <span className="font-black text-slate-900 block mb-1">Pre-Check Data</span>
                                                <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                                                    Uploading data with the same Aadhaar Number will create duplicate records in the system. Please verify your spreadsheet before starting the import.
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            );
        }

        if (activeTab === 'export_data') {
            return (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-12 max-w-2xl mx-auto text-center">
                        <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-sm">
                            <Download size={36} />
                        </div>
                        <h2 className="text-3xl font-black text-slate-900 mb-3">Export Student Data</h2>
                        <p className="text-slate-500 font-medium mb-8">
                            Download a complete Excel report of all admitted students in the Master Data Sheet format.
                        </p>

                        <div className="p-6 bg-amber-50 rounded-2xl border border-amber-100 mb-8 text-left flex gap-4">
                            <AlertCircle className="shrink-0 text-amber-500" size={24} />
                            <div>
                                <h4 className="font-bold text-amber-900 mb-1">Important Note</h4>
                                <p className="text-amber-700 text-sm font-medium leading-relaxed">
                                    Export Student Data In Every 15 Days to maintain an offline backup of your latest institutional records.
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={() => {
                                try {
                                    schoolFormService.exportAllStudentsExcel(students, schoolDetails?.school_language?.toLowerCase() === 'marathi');
                                    toast.success('Data Exported Successfully!');
                                } catch (error) {
                                    toast.error('Failed to export data');
                                }
                            }}
                            className="w-full sm:w-auto px-10 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-2xl transition-all shadow-xl shadow-indigo-100 flex items-center justify-center gap-3 mx-auto"
                        >
                            <FileSpreadsheet size={20} />
                            Download Excel Report
                        </button>
                    </div>
                </div>
            );
        }

        if (activeTab === 'manage_teachers') {
            const filteredTeachers = teachers.filter(t =>
                t.full_name.toLowerCase().includes(teacherSearchTerm.toLowerCase()) ||
                (t.designation && t.designation.toLowerCase().includes(teacherSearchTerm.toLowerCase())) ||
                (t.mobile_number && t.mobile_number.includes(teacherSearchTerm))
            );

            return (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {/* Header Card */}
                    <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div>
                            <h2 className="text-2xl font-black text-slate-900 leading-tight">School Teacher Directory</h2>
                            <p className="text-slate-500 font-medium text-sm mt-1">Manage profiles, designations, and details for teaching staff</p>
                        </div>
                        <button
                            onClick={() => {
                                setSelectedTeacher({
                                    full_name: '',
                                    designation: '',
                                    dob: '',
                                    mobile_number: '',
                                    address: ''
                                });
                                setIsTeacherModalOpen(true);
                            }}
                            className="px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl transition-all shadow-xl shadow-indigo-100 flex items-center justify-center gap-2 text-sm self-start md:self-auto"
                        >
                            <Plus size={18} />
                            Add New Teacher
                        </button>
                    </div>

                    {/* Table Container */}
                    <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
                        <div className="p-8 border-b border-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                            <div>
                                <h3 className="text-lg font-bold text-indigo-600 uppercase tracking-wider">TEACHING STAFF</h3>
                                <p className="text-slate-400 text-xs mt-0.5">Total: {teachers.length} registered teachers</p>
                            </div>
                            <div className="relative group w-full sm:w-80">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={18} />
                                <input
                                    type="text"
                                    placeholder="Search teachers..."
                                    value={teacherSearchTerm}
                                    onChange={(e) => setTeacherSearchTerm(e.target.value)}
                                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                                />
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50/50 text-indigo-600 text-[10px] font-black tracking-[0.1em] uppercase">
                                    <tr>
                                        <th className="px-8 py-5">Full Name</th>
                                        <th className="px-8 py-5">Designation</th>
                                        <th className="px-8 py-5">Date of Birth</th>
                                        <th className="px-8 py-5">Mobile Number</th>
                                        <th className="px-8 py-5">Address</th>
                                        <th className="px-8 py-5">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {filteredTeachers.length > 0 ? (
                                        filteredTeachers.map((teacher) => (
                                            <tr key={teacher.id} className="hover:bg-slate-50/30 transition-all group">
                                                <td className="px-8 py-6 font-bold text-slate-800 text-sm">{teacher.full_name}</td>
                                                <td className="px-8 py-6 text-slate-600 text-sm font-semibold">
                                                    <span className="px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-bold">
                                                        {teacher.designation || 'N/A'}
                                                    </span>
                                                </td>
                                                <td className="px-8 py-6 text-slate-500 text-sm font-semibold">{teacher.dob || 'N/A'}</td>
                                                <td className="px-8 py-6 text-slate-600 text-sm font-semibold">{teacher.mobile_number || 'N/A'}</td>
                                                <td className="px-8 py-6 text-slate-500 text-sm max-w-xs truncate font-medium">{teacher.address || 'N/A'}</td>
                                                <td className="px-8 py-6">
                                                    <div className="flex items-center gap-3">
                                                        <button
                                                            onClick={() => {
                                                                setSelectedTeacher({ ...teacher });
                                                                setIsTeacherModalOpen(true);
                                                            }}
                                                            className="p-2.5 hover:bg-indigo-50 hover:text-indigo-600 rounded-xl transition-all text-slate-400"
                                                            title="Edit Details"
                                                        >
                                                            <Edit3 size={18} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleTeacherDelete(teacher.id!)}
                                                            className="p-2.5 hover:bg-rose-50 hover:text-rose-600 rounded-xl transition-all text-slate-400"
                                                            title="Delete Teacher"
                                                        >
                                                            <Trash2 size={18} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={6} className="px-8 py-12 text-center text-slate-400 font-medium">
                                                No teachers found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            );
        }

        return (
            <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-12 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center gap-4 border-b border-slate-100 pb-6">
                    <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
                        <Settings size={32} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-slate-900">Institutional Settings</h2>
                        <p className="text-slate-500 font-medium mt-1">Configure global parameters and generation limits</p>
                    </div>
                </div>

                <div className="space-y-6">
                    <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                        <FileText size={18} className="text-indigo-600" /> Document Generation Limits
                    </h3>
                    <p className="text-sm text-slate-500">Set the maximum number of times each document type can be generated for a single student. Leave blank or 0 for unlimited.</p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 max-w-4xl">
                        {[
                            { key: 'bonafide', label: 'Bonafide Certificate' },
                            { key: 'leaving', label: 'Transfer / Leaving Certificate' },
                            { key: 'idcard', label: 'Student ID Card' },
                            { key: 'idcard_teacher', label: 'Teacher ID Card' },
                            { key: 'attendance', label: 'Attendance Certificate' },
                        ].map((docType) => (
                            <div key={docType.key} className="space-y-2">
                                <label className="text-xs font-black text-slate-500 uppercase tracking-wider">{docType.label}</label>
                                <input
                                    type="number"
                                    min="0"
                                    value={schoolDetails?.document_generation_limits?.[docType.key] || ''}
                                    onChange={(e) => {
                                        const val = e.target.value ? parseInt(e.target.value) : undefined;
                                        const newLimits = { ...schoolDetails?.document_generation_limits, [docType.key]: val };
                                        setSchoolDetails(prev => prev ? { ...prev, document_generation_limits: newLimits as any } : null);
                                    }}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                                    placeholder="e.g. 2"
                                />
                            </div>
                        ))}
                    </div>

                    <div className="pt-6 border-t border-slate-100 flex gap-4">
                        <button
                            onClick={async () => {
                                try {
                                    if (schoolDetails) {
                                        await schoolFormService.updateSchoolDetails(schoolDetails.id, {
                                            document_generation_limits: schoolDetails.document_generation_limits
                                        });
                                        toast.success('Settings saved successfully');
                                    }
                                } catch (error) {
                                    toast.error('Failed to save settings');
                                }
                            }}
                            className="px-8 py-3.5 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 flex items-center gap-2"
                        >
                            <Save size={18} /> Save Settings
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-[#f8fafc] flex">
            {/* Sidebar */}
            <aside className="w-72 bg-white border-r border-slate-100 flex flex-col fixed h-full z-40">
                <div className="p-8 border-b border-slate-50 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-100 shrink-0">
                        <School size={20} />
                    </div>
                    <div className="min-w-0">
                        <h1 className="font-black text-slate-900 text-sm leading-tight truncate">{schoolDetails?.name || 'School Portal'}</h1>
                        <p className="text-slate-400 text-[10px] font-black tracking-widest uppercase truncate mt-0.5">Administrator</p>
                    </div>
                </div>

                <nav className="flex-1 p-6 space-y-2 overflow-y-auto">
                    <SidebarItem
                        icon={LayoutDashboard}
                        label="Dashboard"
                        active={activeTab === 'dashboard'}
                        onClick={() => setActiveTab('dashboard')}
                    />
                    <SidebarItem
                        icon={Award}
                        label="Certificates"
                        active={activeTab === 'certificates'}
                        onClick={() => setActiveTab('certificates')}
                    />
                    <SidebarItem
                        icon={FileText}
                        label="Transfer Certificates"
                        active={activeTab === 'transfer_certificates'}
                        onClick={() => setActiveTab('transfer_certificates')}
                    />
                    <SidebarItem
                        icon={FileSpreadsheet}
                        label="Student Onboard"
                        active={activeTab === 'student_onboard'}
                        onClick={() => setActiveTab('student_onboard')}
                    />
                    <SidebarItem
                        icon={Download}
                        label="Export Data"
                        active={activeTab === 'export_data'}
                        onClick={() => setActiveTab('export_data')}
                    />
                    <SidebarItem
                        icon={UserCheck}
                        label="Manage Teachers"
                        active={activeTab === 'manage_teachers'}
                        onClick={() => setActiveTab('manage_teachers')}
                    />
                    <div className="pt-4 mt-4 border-t border-slate-50">
                        <SidebarItem
                            icon={Settings}
                            label="Settings"
                            active={activeTab === 'settings'}
                            onClick={() => setActiveTab('settings')}
                        />
                    </div>
                </nav>

                <div className="p-6 border-t border-slate-50">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-4 rounded-2xl text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-all group font-bold text-sm"
                    >
                        <LogOut size={20} className="text-slate-400 group-hover:text-rose-600" />
                        <span>Sign Out</span>
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 ml-72 flex flex-col min-h-screen">
                {/* Top Header */}
                <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-100 sticky top-0 z-30 px-8 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <span className="text-slate-400 font-medium text-sm">Pages</span>
                        <ChevronRight size={14} className="text-slate-300" />
                        <span className="text-slate-900 font-bold text-sm capitalize">{activeTab}</span>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="px-4 py-2 bg-emerald-50 text-emerald-600 text-[10px] font-black rounded-full tracking-widest uppercase flex items-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            System Online
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="p-10 flex-1 max-w-[1400px]">
                    {renderMainContent()}
                </main>

                <div className="px-10 pb-8">
                    <PoweredBy />
                </div>
            </div>

            {/* Edit Modal */}
            {isEditModalOpen && selectedStudent && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsEditModalOpen(false)} />
                    <div className="bg-white rounded-[32px] w-full max-w-5xl relative shadow-2xl flex flex-col max-h-[90vh]">
                        <div className="p-8 border-b border-slate-50 flex items-center justify-between shrink-0">
                            <div>
                                <h3 className="text-2xl font-black text-slate-900 leading-tight">Student Comprehensive Record</h3>
                                <p className="text-slate-500 font-medium text-sm">Ref: {(selectedStudent as any).alphanumeric_id} | {selectedStudent.full_name}</p>
                            </div>
                            <button onClick={() => setIsEditModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleUpdateSubmit} className="flex-1 overflow-y-auto p-8 space-y-10 custom-scrollbar">
                            {/* Academic Details Section */}
                            <section className="space-y-6">
                                <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                                    <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                                        <GraduationCap size={18} />
                                    </div>
                                    <h4 className="text-lg font-bold text-indigo-600">ACADEMIC DETAILS</h4>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {[
                                        { label: 'GRN (General Register No)', name: 'grn', placeholder: 'Enter GRN' },
                                        { label: 'Student UID', name: 'student_uid', placeholder: 'Enter UID' },
                                        { label: 'Current Standard', name: 'current_standard', placeholder: 'Standard/Grade' },
                                        { label: 'Current Division', name: 'current_division', placeholder: 'Section/Division' },
                                        { label: 'Current Roll Number', name: 'current_roll_number', placeholder: 'Class Roll No' },
                                        { label: 'Admission Type', name: 'admission_type', placeholder: 'e.g. Regular / Transfer' },
                                        { label: 'First Admitted Class', name: 'first_admitted_into', placeholder: 'Class name' },
                                        { label: 'Fees Structure', name: 'fees_structure', placeholder: 'Category/Plan' },
                                        { label: 'Board Registration No.', name: 'board_registration_no', placeholder: 'Reg Number' },
                                        { label: 'APAAR ID', name: 'apar_id', placeholder: 'APAAR ID' },
                                        { label: 'PEN Number', name: 'pen_number', placeholder: 'PEN No' },
                                        { label: 'Admission Desired Standard', name: 'grade_admission_desired', placeholder: 'Level' },
                                        { label: 'Last Attended School', name: 'last_attended_school', placeholder: 'School name', marathiName: 'last_attended_school_marathi', marathiLabel: 'Last Attended School (Marathi)' },
                                        { label: 'Admission Date', name: 'admission_date', placeholder: 'DD/MM/YYYY' },
                                        { label: 'Student ID', name: 'student_id', placeholder: 'Internal UID' },
                                        { label: 'Passed Out Status', name: 'is_passedout', placeholder: 'Y/N' },
                                        { label: 'Transfer Status', name: 'is_transfered', placeholder: 'Y/N' },

                                    ].map((f) => (
                                        <React.Fragment key={f.name}>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{f.label}</label>
                                                {f.name === 'current_standard' || f.name === 'grade_admission_desired' ? (
                                                    <select
                                                        name={f.name}
                                                        value={(selectedStudent as any)[f.name] || ''}
                                                        onChange={handleUpdateChange}
                                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-medium text-slate-900 transition-all appearance-none cursor-pointer"
                                                    >
                                                        <option value="">Select Standard</option>
                                                        {STANDARDS.map(std => (
                                                            <option key={std} value={std}>{std}</option>
                                                        ))}
                                                    </select>
                                                ) : f.name === 'is_passedout' || f.name === 'is_transfered' ? (
                                                    <select
                                                        name={f.name}
                                                        value={(selectedStudent as any)[f.name] || 'N'}
                                                        onChange={handleUpdateChange}
                                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-medium text-slate-900 transition-all appearance-none cursor-pointer"
                                                    >
                                                        <option value="N">No</option>
                                                        <option value="Y">Yes</option>
                                                    </select>
                                                ) : (
                                                    <input
                                                        type="text" name={f.name} value={(selectedStudent as any)[f.name] || ''} onChange={handleUpdateChange}

                                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-medium text-slate-900 transition-all"
                                                        placeholder={f.placeholder}
                                                    />
                                                )}
                                            </div>
                                            {schoolDetails?.school_language?.toLowerCase() === 'marathi' && f.marathiName && (
                                                <div className="space-y-2">
                                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{f.marathiLabel}</label>
                                                    <input
                                                        type="text" name={f.marathiName}
                                                        value={(selectedStudent as any)?.lingual_details?.[f.marathiName] || ''}
                                                        onChange={handleLingualChange}
                                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-medium text-slate-900 transition-all"
                                                        placeholder={`${f.placeholder} (मराठी)`}
                                                    />
                                                </div>
                                            )}
                                        </React.Fragment>
                                    ))}
                                </div>
                            </section>

                            {/* Personal Details Section */}
                            <section className="space-y-6">
                                <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                                    <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                                        <Users size={18} />
                                    </div>
                                    <h4 className="text-lg font-bold text-indigo-600">PERSONAL DETAILS</h4>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {[
                                        { label: 'Full Name', name: 'full_name', placeholder: 'Student full name', marathiName: 'full_name_marathi', marathiLabel: 'Full Name (Marathi)' },
                                        { label: 'Gender', name: 'gender', placeholder: 'Male/Female/Other' },
                                        { label: 'Date of Birth', name: 'dob', placeholder: 'DD-MM-YYYY', marathiName: 'dob_words_marathi', marathiLabel: "Date of Birth (in Words)" },
                                        { label: 'Aadhaar Number', name: 'aadhaar_number', placeholder: '12-digit number' },
                                        { label: 'Father\'s Name', name: 'fathers_name', placeholder: 'Father name', marathiName: 'fathers_name_marathi', marathiLabel: "Father's Name (Marathi)" },
                                        { label: 'Mother\'s Name', name: 'mothers_name', placeholder: 'Mother name', marathiName: 'mothers_name_marathi', marathiLabel: "Mother's Name (Marathi)" },
                                        { label: 'Religion', name: 'religion', placeholder: 'Religion', marathiName: 'religion_marathi', marathiLabel: 'Religion (Marathi)' },
                                        { label: 'Caste', name: 'caste', placeholder: 'Caste', marathiName: 'caste_marathi', marathiLabel: 'Caste (Marathi)' },
                                        { label: 'Category', name: 'category', placeholder: 'General/OBC/SC/ST' },
                                        { label: 'Mobile (Self)', name: 'mobile_number_self', placeholder: '10 digit number' },
                                        { label: 'Mobile (Guardian)', name: 'mobile_number_guardian', placeholder: '10 digit number' },
                                        { label: 'Blood Group', name: 'blood_group', placeholder: 'O+, A+, etc' },
                                        { label: 'Mother Tongue', name: 'mother_tongue', placeholder: 'Language', marathiName: 'mother_tongue_marathi', marathiLabel: 'Mother Tongue (Marathi)' },
                                        { label: 'Email ID', name: 'email_id', placeholder: 'example@email.com' },
                                        { label: 'Birth Place', name: 'birth_place', placeholder: 'City/Village', marathiName: 'birth_place_marathi', marathiLabel: 'Birth Place (Marathi)' },
                                        { label: 'Disability', name: 'disability', placeholder: 'Yes/No' },
                                        { label: 'Disability Type', name: 'disability_type', placeholder: 'If any' },
                                        { label: 'Pincode', name: 'pincode', placeholder: '6-digit code' },
                                        { label: 'State', name: 'state', placeholder: 'e.g. Maharashtra' },
                                        { label: 'Nationality', name: 'nationality', placeholder: 'e.g. Indian' },
                                    ].map((f) => (
                                        <React.Fragment key={f.name}>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{f.label}</label>
                                                <input
                                                    type="text" name={f.name} value={(selectedStudent as any)[f.name] || ''} onChange={handleUpdateChange}

                                                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-medium text-slate-800 transition-all"
                                                    placeholder={f.placeholder}
                                                />
                                            </div>
                                            {schoolDetails?.school_language?.toLowerCase() === 'marathi' && f.marathiName && (
                                                <div className="space-y-2">
                                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{f.marathiLabel}</label>
                                                    <input
                                                        type="text" name={f.marathiName}
                                                        value={(selectedStudent as any)?.lingual_details?.[f.marathiName] || ''}
                                                        onChange={handleLingualChange}
                                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-medium text-slate-800 transition-all"
                                                        placeholder={`${f.placeholder} (मराठी)`}
                                                    />
                                                </div>
                                            )}
                                        </React.Fragment>
                                    ))}
                                    <div className="space-y-2 lg:col-span-3">
                                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Permanent Address</label>
                                        <textarea
                                            name="permanent_address" value={selectedStudent.permanent_address || ''} onChange={(e: any) => handleUpdateChange(e)}

                                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-medium text-slate-800 min-h-[80px]"
                                            placeholder="Full permanent address"
                                        />
                                    </div>
                                    {schoolDetails?.school_language?.toLowerCase() === 'marathi' && (
                                        <div className="space-y-2 lg:col-span-3">
                                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Permanent Address (Marathi)</label>
                                            <textarea
                                                name="permanent_address_marathi"
                                                value={(selectedStudent as any)?.lingual_details?.permanent_address_marathi || ''}
                                                onChange={handleLingualChange}
                                                className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-medium text-slate-800 min-h-[80px]"
                                                placeholder="Full permanent address (मराठी)"
                                            />
                                        </div>
                                    )}
                                    <div className="space-y-2 lg:col-span-3">
                                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Local Address</label>
                                        <textarea
                                            name="local_address" value={selectedStudent.local_address || ''} onChange={(e: any) => handleUpdateChange(e)}

                                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-medium text-slate-800 min-h-[80px]"
                                            placeholder="Current residential address"
                                        />
                                    </div>
                                    {schoolDetails?.school_language?.toLowerCase() === 'marathi' && (
                                        <div className="space-y-2 lg:col-span-3">
                                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Local Address (Marathi)</label>
                                            <textarea
                                                name="local_address_marathi"
                                                value={(selectedStudent as any)?.lingual_details?.local_address_marathi || ''}
                                                onChange={handleLingualChange}
                                                className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-medium text-slate-800 min-h-[80px]"
                                                placeholder="Current residential address (मराठी)"
                                            />
                                        </div>
                                    )}
                                </div>
                            </section>
                        </form>

                        <div className="p-8 border-t border-slate-50 shrink-0 flex items-center gap-4">
                            <button
                                onClick={() => setIsEditModalOpen(false)}
                                className="flex-1 px-6 py-4 rounded-2xl text-slate-400 font-bold text-sm bg-slate-50 hover:bg-slate-100 transition-all border border-slate-100"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleUpdateSubmit}
                                disabled={submitting}
                                className="flex-[2] bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold py-4 rounded-2xl shadow-xl shadow-indigo-100 transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
                            >
                                {submitting ? <Loader2 className="animate-spin" size={20} /> : <><Save size={18} /> Save Changes</>}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Add Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsAddModalOpen(false)} />
                    <div className="bg-white rounded-[32px] w-full max-w-5xl relative shadow-2xl flex flex-col max-h-[90vh]">
                        <div className="p-8 border-b border-slate-50 flex items-center justify-between shrink-0">
                            <div>
                                <h3 className="text-2xl font-black text-slate-900 leading-tight">Insert Student Details</h3>
                                <p className="text-slate-500 font-medium text-sm">Fill out the details below to add a new student</p>
                            </div>
                            <button onClick={() => setIsAddModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleAddSubmit} className="flex-1 overflow-y-auto p-8 space-y-10 custom-scrollbar">
                            {/* Academic Details Section */}
                            <section className="space-y-6">
                                <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                                    <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                                        <GraduationCap size={18} />
                                    </div>
                                    <h4 className="text-lg font-bold text-indigo-600">ACADEMIC DETAILS</h4>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {[
                                        { label: 'GRN (General Register No)', name: 'grn', placeholder: 'Enter GRN' },
                                        { label: 'Student UID', name: 'student_uid', placeholder: 'Enter UID' },
                                        { label: 'Current Standard', name: 'current_standard', placeholder: 'Standard/Grade' },
                                        { label: 'Current Division', name: 'current_division', placeholder: 'Section/Division' },
                                        { label: 'Current Roll Number', name: 'current_roll_number', placeholder: 'Class Roll No' },
                                        { label: 'Admission Type', name: 'admission_type', placeholder: 'e.g. Regular / Transfer' },
                                        { label: 'First Admitted Class', name: 'first_admitted_into', placeholder: 'Class name' },
                                        { label: 'Fees Structure', name: 'fees_structure', placeholder: 'Category/Plan' },
                                        { label: 'Board Registration No.', name: 'board_registration_no', placeholder: 'Reg Number' },
                                        { label: 'APAAR ID', name: 'apar_id', placeholder: 'APAAR ID' },
                                        { label: 'PEN Number', name: 'pen_number', placeholder: 'PEN No' },
                                        { label: 'Admission Desired Standard', name: 'grade_admission_desired', placeholder: 'Level' },
                                        { label: 'Last Attended School', name: 'last_attended_school', placeholder: 'School name', marathiName: 'last_attended_school_marathi', marathiLabel: 'Last Attended School (Marathi)' },
                                        { label: 'Admission Date', name: 'admission_date', placeholder: 'DD/MM/YYYY' },
                                        { label: 'Student ID', name: 'student_id', placeholder: 'Internal UID' },

                                    ].map((f) => (
                                        <React.Fragment key={f.name}>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{f.label}</label>
                                                {f.name === 'current_standard' || f.name === 'grade_admission_desired' ? (
                                                    <select
                                                        name={f.name}
                                                        value={(newStudent as any)[f.name] || ''}
                                                        onChange={handleAddChange}
                                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-medium text-slate-900 transition-all appearance-none cursor-pointer"
                                                    >
                                                        <option value="">Select Standard</option>
                                                        {STANDARDS.map(std => (
                                                            <option key={std} value={std}>{std}</option>
                                                        ))}
                                                    </select>
                                                ) : (
                                                    <input
                                                        type="text" name={f.name} value={(newStudent as any)[f.name] || ''} onChange={handleAddChange}

                                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-medium text-slate-900 transition-all"
                                                        placeholder={f.placeholder}
                                                    />
                                                )}
                                            </div>
                                            {schoolDetails?.school_language?.toLowerCase() === 'marathi' && f.marathiName && (
                                                <div className="space-y-2">
                                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{f.marathiLabel}</label>
                                                    <input
                                                        type="text" name={f.marathiName}
                                                        value={(newStudent as any)?.lingual_details?.[f.marathiName] || ''}
                                                        onChange={handleAddLingualChange}
                                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-medium text-slate-900 transition-all"
                                                        placeholder={`${f.placeholder} (मराठी)`}
                                                    />
                                                </div>
                                            )}
                                        </React.Fragment>
                                    ))}
                                </div>
                            </section>

                            {/* Personal Details Section */}
                            <section className="space-y-6">
                                <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                                    <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                                        <Users size={18} />
                                    </div>
                                    <h4 className="text-lg font-bold text-indigo-600">PERSONAL DETAILS</h4>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {[
                                        { label: 'Full Name', name: 'full_name', placeholder: 'Student full name', marathiName: 'full_name_marathi', marathiLabel: 'Full Name (Marathi)' },
                                        { label: 'Gender', name: 'gender', placeholder: 'Male/Female/Other' },
                                        { label: 'Date of Birth', name: 'dob', placeholder: 'DD-MM-YYYY', marathiName: 'dob_words_marathi', marathiLabel: "Date of Birth (in Words)" },
                                        { label: 'Aadhaar Number', name: 'aadhaar_number', placeholder: '12-digit number' },
                                        { label: 'Father\'s Name', name: 'fathers_name', placeholder: 'Father name', marathiName: 'fathers_name_marathi', marathiLabel: "Father's Name (Marathi)" },
                                        { label: 'Mother\'s Name', name: 'mothers_name', placeholder: 'Mother name', marathiName: 'mothers_name_marathi', marathiLabel: "Mother's Name (Marathi)" },
                                        { label: 'Religion', name: 'religion', placeholder: 'Religion', marathiName: 'religion_marathi', marathiLabel: 'Religion (Marathi)' },
                                        { label: 'Caste', name: 'caste', placeholder: 'Caste', marathiName: 'caste_marathi', marathiLabel: 'Caste (Marathi)' },
                                        { label: 'Category', name: 'category', placeholder: 'General/OBC/SC/ST' },
                                        { label: 'Mobile (Self)', name: 'mobile_number_self', placeholder: '10 digit number' },
                                        { label: 'Mobile (Guardian)', name: 'mobile_number_guardian', placeholder: '10 digit number' },
                                        { label: 'Blood Group', name: 'blood_group', placeholder: 'O+, A+, etc' },
                                        { label: 'Mother Tongue', name: 'mother_tongue', placeholder: 'Language', marathiName: 'mother_tongue_marathi', marathiLabel: 'Mother Tongue (Marathi)' },
                                        { label: 'Email ID', name: 'email_id', placeholder: 'example@email.com' },
                                        { label: 'Birth Place', name: 'birth_place', placeholder: 'City/Village', marathiName: 'birth_place_marathi', marathiLabel: 'Birth Place (Marathi)' },
                                        { label: 'Disability', name: 'disability', placeholder: 'Yes/No' },
                                        { label: 'Disability Type', name: 'disability_type', placeholder: 'If any' },
                                        { label: 'Pincode', name: 'pincode', placeholder: '6-digit code' },
                                        { label: 'State', name: 'state', placeholder: 'e.g. Maharashtra' },
                                        { label: 'Nationality', name: 'nationality', placeholder: 'e.g. Indian' },
                                    ].map((f) => (
                                        <React.Fragment key={f.name}>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{f.label}</label>
                                                <input
                                                    type="text" name={f.name} value={(newStudent as any)[f.name] || ''} onChange={handleAddChange}

                                                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-medium text-slate-800 transition-all"
                                                    placeholder={f.placeholder}
                                                />
                                            </div>
                                            {schoolDetails?.school_language?.toLowerCase() === 'marathi' && f.marathiName && (
                                                <div className="space-y-2">
                                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{f.marathiLabel}</label>
                                                    <input
                                                        type="text" name={f.marathiName}
                                                        value={(newStudent as any)?.lingual_details?.[f.marathiName] || ''}
                                                        onChange={handleAddLingualChange}
                                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-medium text-slate-800 transition-all"
                                                        placeholder={`${f.placeholder} (मराठी)`}
                                                    />
                                                </div>
                                            )}
                                        </React.Fragment>
                                    ))}
                                    <div className="space-y-2 lg:col-span-3">
                                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Permanent Address</label>
                                        <textarea
                                            name="permanent_address" value={newStudent.permanent_address || ''} onChange={(e: any) => handleAddChange(e)}

                                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-medium text-slate-800 min-h-[80px]"
                                            placeholder="Full permanent address"
                                        />
                                    </div>
                                    {schoolDetails?.school_language?.toLowerCase() === 'marathi' && (
                                        <div className="space-y-2 lg:col-span-3">
                                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Permanent Address (Marathi)</label>
                                            <textarea
                                                name="permanent_address_marathi"
                                                value={(newStudent as any)?.lingual_details?.permanent_address_marathi || ''}
                                                onChange={handleAddLingualChange}
                                                className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-medium text-slate-800 min-h-[80px]"
                                                placeholder="Full permanent address (मराठी)"
                                            />
                                        </div>
                                    )}
                                    <div className="space-y-2 lg:col-span-3">
                                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Local Address</label>
                                        <textarea
                                            name="local_address" value={newStudent.local_address || ''} onChange={(e: any) => handleAddChange(e)}

                                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-medium text-slate-800 min-h-[80px]"
                                            placeholder="Current residential address"
                                        />
                                    </div>
                                    {schoolDetails?.school_language?.toLowerCase() === 'marathi' && (
                                        <div className="space-y-2 lg:col-span-3">
                                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Local Address (Marathi)</label>
                                            <textarea
                                                name="local_address_marathi"
                                                value={(newStudent as any)?.lingual_details?.local_address_marathi || ''}
                                                onChange={handleAddLingualChange}
                                                className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-medium text-slate-800 min-h-[80px]"
                                                placeholder="Current residential address (मराठी)"
                                            />
                                        </div>
                                    )}
                                </div>
                            </section>
                        </form>

                        <div className="p-8 border-t border-slate-50 shrink-0 flex items-center gap-4">
                            <button
                                onClick={() => setIsAddModalOpen(false)}
                                className="flex-1 px-6 py-4 rounded-2xl text-slate-400 font-bold text-sm bg-slate-50 hover:bg-slate-100 transition-all border border-slate-100"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleAddSubmit}
                                disabled={adding}
                                className="flex-[2] bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold py-4 rounded-2xl shadow-xl shadow-indigo-100 transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
                            >
                                {adding ? <Loader2 className="animate-spin" size={20} /> : <><Save size={18} /> Save Changes</>}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Unified Preview & Edit Modal */}
            {isPreviewModalActive && previewStudent && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6 lg:p-10">
                    <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md" onClick={() => { setIsPreviewModalActive(false); stopCamera(); }} />
                    <div className="bg-white rounded-[32px] w-full max-w-[95vw] h-[90vh] relative shadow-2xl flex overflow-hidden animate-in zoom-in duration-300">

                        {/* Absolute Close Button */}
                        <button
                            onClick={() => { setIsPreviewModalActive(false); stopCamera(); }}
                            className="absolute top-6 right-6 z-[70] p-2 bg-slate-100 hover:bg-slate-200 hover:text-rose-600 rounded-full transition-all text-slate-500 shadow-sm"
                        >
                            <X size={24} />
                        </button>

                        {/* Left Side: Preview (60%) */}
                        <div className="w-[60%] flex flex-col bg-slate-100/50">
                            <div className="p-6 border-b border-slate-200 flex items-center justify-between shrink-0 bg-white shadow-sm z-10">
                                <div>
                                    <h3 className="text-xl font-black text-slate-900 leading-tight">Certificate Setup</h3>
                                    <p className="text-slate-500 font-medium text-xs">Verify design and details on the left, edit on the right.</p>
                                </div>
                                {schoolDetails?.document_generation_limits && schoolDetails.document_generation_limits[previewType] && (
                                    <div className="bg-indigo-50 border border-indigo-100 px-4 py-2 rounded-xl flex items-center gap-2 text-indigo-700 shadow-sm">
                                        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-indigo-600 shadow-inner font-bold text-sm">
                                            {documentStats[previewType]?.count || 0}
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-[10px] uppercase tracking-widest font-black text-indigo-400 leading-none">Generated</span>
                                            <span className="text-xs font-bold leading-tight">Limit: {schoolDetails.document_generation_limits[previewType]}</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                            <div className="flex-1 relative overflow-y-auto p-6 bg-slate-100/50 custom-scrollbar">
                                {isPreviewGenerating ? (
                                    <div className="h-full flex flex-col items-center justify-center animate-in fade-in duration-300">
                                        <div className="w-16 h-16 rounded-2xl bg-white shadow-2xl flex items-center justify-center mb-6">
                                            <Loader2 size={32} className="text-indigo-600 animate-spin" />
                                        </div>
                                        <p className="text-lg font-black text-slate-800">Generating Preview...</p>
                                        <p className="text-sm font-medium text-slate-500 mt-1">Applying your latest changes</p>
                                    </div>
                                ) : activeTemplate ? (
                                    <div className="w-full flex justify-center py-4">
                                        <div
                                            className="bg-white shadow-2xl border border-slate-200 origin-top transform"
                                            style={{
                                                width: activeTemplate.page_size === 'idcard' ? '86mm' : '210mm',
                                                minHeight: activeTemplate.page_size === 'idcard' ? '140mm' : '297mm',
                                                padding: activeTemplate.margin || '0',
                                                boxSizing: 'border-box'
                                            }}
                                            dangerouslySetInnerHTML={{
                                                __html: schoolFormService.renderHtmlTemplate(
                                                    activeTemplate.html_content,
                                                    {
                                                        ...previewStudent,
                                                        school: schoolDetails,
                                                        student_photo: capturedPhoto || (previewStudent as any).student_photo || '/placeholder_student.png',
                                                        school_logo_base64: schoolDetails?.logo_image_name
                                                            ? `/school-logos/${schoolDetails.logo_image_name}`
                                                            : '/school-logos/school_logo.png'
                                                    }
                                                )
                                            }}
                                        />
                                    </div>
                                ) : previewUrl ? (
                                    <div className="w-full h-full min-h-[800px] flex items-center justify-center bg-slate-100 rounded-2xl border border-slate-200 shadow-inner overflow-hidden">
                                        {(previewType === 'idcard' || previewType === 'idcard_teacher') && !activeTemplate ? (
                                            <img src={previewUrl} alt="ID Card Preview" className="max-w-full max-h-full shadow-lg" style={{ objectFit: 'contain' }} />
                                        ) : (
                                            <iframe
                                                src={`${previewUrl}#toolbar=0`}
                                                className="w-full h-full bg-white"
                                                title="Unified PDF Preview"
                                            />
                                        )}
                                    </div>
                                ) : (
                                    <div className="h-full flex items-center justify-center text-slate-400 font-bold">Preview not available</div>
                                )}
                            </div>
                        </div>

                        {/* Right Side: Edit Form (40%) */}
                        <div className="w-[40%] flex flex-col bg-white border-l border-slate-200 shadow-[-10px_0_20px_-10px_rgba(0,0,0,0.05)] z-20">
                            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar space-y-8">

                                {/* Photo Capture (Dynamic OR Static) */}
                                {((activeTemplate && dynamicFields.some(f => f.field_type === 'photo')) || previewType === 'idcard' || previewType === 'idcard_teacher') && (

                                    <div className="space-y-4">
                                        <div className="flex items-center gap-3 border-b border-slate-100 pb-2">
                                            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                                                <Camera size={16} />
                                            </div>
                                            <h4 className="text-base font-bold text-slate-800">{previewType === 'idcard_teacher' ? 'Teacher Photo' : 'Student Photo'}</h4>
                                        </div>

                                        {capturedPhoto ? (
                                            <div className="flex flex-col items-center gap-4 bg-slate-50 p-6 rounded-3xl border border-slate-100">
                                                <div className="w-32 h-40 rounded-2xl overflow-hidden border-2 border-emerald-200 shadow-xl shadow-emerald-100/50">
                                                    <img src={capturedPhoto} alt="Captured" className="w-full h-full object-cover" />
                                                </div>
                                                <button
                                                    onClick={() => setCapturedPhoto(null)}
                                                    className="text-xs font-bold text-rose-500 hover:text-rose-700 hover:bg-rose-50 px-4 py-2 rounded-xl transition-colors"
                                                >
                                                    Remove Photo
                                                </button>
                                            </div>
                                        ) : isCameraActive ? (
                                            <div className="flex flex-col items-center gap-4 bg-slate-50 p-6 rounded-3xl border border-slate-100">
                                                <div className="w-full h-48 rounded-2xl overflow-hidden bg-black shadow-inner">
                                                    <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                                                </div>
                                                <div className="flex gap-3 w-full">
                                                    <button
                                                        onClick={captureFromCamera}
                                                        className="flex-1 py-3 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 transition-all shadow-lg flex items-center justify-center gap-2 text-sm"
                                                    >
                                                        <Camera size={18} /> Capture
                                                    </button>
                                                    <button
                                                        onClick={stopCamera}
                                                        className="px-6 py-3 border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-100 transition-all text-sm"
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="grid grid-cols-2 gap-4">
                                                <label className="flex flex-col items-center justify-center gap-3 p-6 rounded-3xl border-2 border-dashed border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/50 transition-all cursor-pointer group bg-slate-50">
                                                    <div className="w-12 h-12 rounded-2xl bg-white text-indigo-600 shadow-sm flex items-center justify-center group-hover:scale-110 transition-transform">
                                                        <ImageIcon size={24} />
                                                    </div>
                                                    <span className="text-sm font-bold text-slate-700">Upload Photo</span>
                                                    <input type="file" accept="image/*" className="hidden" onChange={handlePhotoFileUpload} />
                                                </label>
                                                <button
                                                    onClick={startCamera}
                                                    className="flex flex-col items-center justify-center gap-3 p-6 rounded-3xl border-2 border-dashed border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/50 transition-all group bg-slate-50"
                                                >
                                                    <div className="w-12 h-12 rounded-2xl bg-white text-emerald-600 shadow-sm flex items-center justify-center group-hover:scale-110 transition-transform">
                                                        <Camera size={24} />
                                                    </div>
                                                    <span className="text-sm font-bold text-slate-700">Take Photo</span>
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Static Certificate Details */}
                                {!activeTemplate && (
                                    <>

                                        {previewType === 'attendance' && (
                                            <div className="space-y-4 animate-in slide-in-from-top-2 duration-300">
                                                <div className="flex items-center gap-3 border-b border-slate-100 pb-2">
                                                    <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                                                        <Check size={16} />
                                                    </div>
                                                    <h4 className="text-base font-bold text-slate-800">Attendance Data</h4>
                                                </div>
                                                <div className="space-y-1.5">
                                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Attendance Percentage (%)</label>
                                                    <div className="relative group">
                                                        <input
                                                            type="text"
                                                            name="attendance_percentage"
                                                            value={(previewStudent as any).attendance_percentage || ''}
                                                            onChange={handlePreviewFieldChange}
                                                            className="w-full bg-emerald-50/50 border border-emerald-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 font-black text-emerald-700 transition-all placeholder:text-emerald-300"
                                                            placeholder="e.g. 82"
                                                        />
                                                        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-emerald-400 font-bold">%</div>
                                                    </div>
                                                </div>
                                                <div className="space-y-1.5">
                                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Academic Year</label>
                                                    <input
                                                        type="text"
                                                        name="academic_year"
                                                        value={(previewStudent as any).academic_year || ''}
                                                        onChange={handlePreviewFieldChange}
                                                        className="w-full bg-emerald-50/50 border border-emerald-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 font-black text-emerald-700 transition-all"
                                                        placeholder="e.g. 2026-27"
                                                    />
                                                </div>
                                            </div>
                                        )}

                                        {previewType === 'bonafide' && (
                                            <div className="space-y-4 animate-in slide-in-from-top-2 duration-300">
                                                <div className="flex items-center gap-3 border-b border-slate-100 pb-2">
                                                    <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                                                        <Award size={16} />
                                                    </div>
                                                    <h4 className="text-base font-bold text-slate-800">Bonafide Details</h4>
                                                </div>
                                                <div className="space-y-1.5">
                                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Academic Year</label>
                                                    <input
                                                        type="text"
                                                        name="academic_year"
                                                        value={(previewStudent as any).academic_year || ''}
                                                        onChange={handlePreviewFieldChange}
                                                        className="w-full bg-indigo-50/50 border border-indigo-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-bold text-indigo-700 transition-all"
                                                        placeholder="e.g. 2026-27"
                                                    />
                                                </div>
                                            </div>
                                        )}

                                        {!activeTemplate && previewType === 'general_register' && (
                                            <div className="space-y-4 animate-in slide-in-from-top-2 duration-300">
                                                <div className="flex items-center gap-3 border-b border-slate-100 pb-2">
                                                    <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                                                        <FileText size={16} />
                                                    </div>
                                                    <h4 className="text-base font-bold text-slate-800">General Register Details</h4>
                                                </div>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    {[
                                                        { label: 'Class at Admission', name: 'first_admitted_into', type: 'select' },
                                                        { label: 'Class at Departure', name: 'class_at_departure', type: 'select' },
                                                        { label: 'Issue Date', name: 'issue_date', placeholder: 'DD/MM/YYYY' },
                                                        { label: 'Reason for Leaving', name: 'reason_for_leaving', placeholder: 'e.g. Further Studies' },
                                                        { label: 'Remark', name: 'remark', placeholder: 'Any extra notes' },
                                                    ].map((f) => (
                                                        <div key={f.name} className="space-y-1.5">
                                                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{f.label}</label>
                                                            {f.type === 'select' ? (
                                                                <select
                                                                    name={f.name}
                                                                    value={(previewStudent as any)[f.name] || ''}
                                                                    onChange={handlePreviewFieldChange}
                                                                    className="w-full bg-amber-50/30 border border-amber-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50 font-bold text-slate-800 transition-all cursor-pointer"
                                                                >
                                                                    <option value="">Select Class</option>
                                                                    {STANDARDS.map(std => (
                                                                        <option key={std} value={std}>{std}</option>
                                                                    ))}
                                                                </select>
                                                            ) : (
                                                                <input
                                                                    type="text"
                                                                    name={f.name}
                                                                    value={(previewStudent as any)[f.name] || ''}
                                                                    onChange={handlePreviewFieldChange}
                                                                    className="w-full bg-amber-50/30 border border-amber-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50 font-bold text-slate-800 transition-all"
                                                                    placeholder={f.placeholder}
                                                                />
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {!activeTemplate && previewType === 'leaving' && (
                                            <div className="space-y-4 animate-in slide-in-from-top-2 duration-300">
                                                <div className="flex items-center gap-3 border-b border-slate-100 pb-2">
                                                    <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
                                                        <FileText size={16} />
                                                    </div>
                                                    <h4 className="text-base font-bold text-slate-800">Transfer Certificate Details</h4>
                                                </div>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    {[
                                                        { label: 'S.L. No.', name: 'sl_no', placeholder: 'Serial Number' },
                                                        { label: 'Admission No.', name: 'admission_no', placeholder: 'e.g. 1234' },
                                                        { label: 'Exam & Result', name: 'exam_taken_result', placeholder: 'Last Exam Result' },
                                                        { label: 'Subjects Studied', name: 'subjects_studied', placeholder: 'e.g. English, Maths' },
                                                        { label: 'Qualified for Promo?', name: 'promotion_qualified', placeholder: 'Yes/No' },
                                                        { label: 'Total Working Days', name: 'total_working_days', placeholder: 'e.g. 210' },
                                                        { label: 'Days Present', name: 'days_present', placeholder: 'e.g. 195' },
                                                        { label: 'General Conduct', name: 'conduct', placeholder: 'Good/Excellent' },
                                                        { label: 'Application Date', name: 'application_date', placeholder: 'DD/MM/YYYY' },
                                                        { label: 'Issue Date', name: 'issue_date', placeholder: 'DD/MM/YYYY' },
                                                        { label: 'Reason for Leaving', name: 'reason_for_leaving', placeholder: 'e.g. Further Studies' },
                                                        { label: 'Remark', name: 'remark', placeholder: 'Any extra notes' },
                                                        { label: 'PEN Number', name: 'pen_number', placeholder: 'PEN No' },
                                                        { label: 'Aadhaar Number', name: 'aadhaar_number', placeholder: '12-digit number' },
                                                    ].map((f) => (
                                                        <div key={f.name} className="space-y-1.5">
                                                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{f.label}</label>
                                                            <input
                                                                type="text"
                                                                name={f.name}
                                                                value={(previewStudent as any)[f.name] || ''}
                                                                onChange={handlePreviewFieldChange}
                                                                className="w-full bg-rose-50/30 border border-rose-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/50 font-bold text-slate-800 transition-all"
                                                                placeholder={f.placeholder}
                                                            />
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </>
                                )}

                                {/* Dynamic Fields from Template */}
                                {activeTemplate && dynamicFields.length > 0 && (
                                    <div className="space-y-4 animate-in slide-in-from-top-2 duration-300">
                                        <div className="flex items-center gap-3 border-b border-slate-100 pb-2">
                                            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                                                <Plus size={16} />
                                            </div>
                                            <h4 className="text-base font-bold text-slate-800">Template Fields</h4>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {dynamicFields.filter(f => f.field_type !== 'photo').map((field) => (
                                                <div key={field.id} className="space-y-1.5">
                                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{field.field_label}</label>
                                                    {field.field_type === 'select' ? (
                                                        <select
                                                            name={field.field_key}
                                                            value={(previewStudent as any)[field.field_key] || ''}
                                                            onChange={handlePreviewFieldChange}
                                                            className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-bold text-slate-800 transition-all appearance-none cursor-pointer"
                                                        >
                                                            <option value="">Select {field.field_label}</option>
                                                            {(() => {
                                                                try {
                                                                    return (JSON.parse(field.field_options || '[]') as string[]).map(opt => (
                                                                        <option key={opt} value={opt}>{opt}</option>
                                                                    ));
                                                                } catch {
                                                                    return null;
                                                                }
                                                            })()}
                                                        </select>
                                                    ) : field.field_type === 'textarea' ? (
                                                        <textarea
                                                            name={field.field_key}
                                                            value={(previewStudent as any)[field.field_key] || ''}
                                                            onChange={handlePreviewFieldChange}
                                                            className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-bold text-slate-800 min-h-[80px]"
                                                        />
                                                    ) : (
                                                        <input
                                                            type={field.field_type === 'number' ? 'number' : field.field_type === 'date' ? 'date' : 'text'}
                                                            name={field.field_key}
                                                            value={(previewStudent as any)[field.field_key] || ''}
                                                            onChange={handlePreviewFieldChange}
                                                            className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-bold text-slate-800 transition-all"
                                                        />
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Teacher Details */}
                                {previewType === 'idcard_teacher' && (
                                    <div className="space-y-4 animate-in slide-in-from-top-2 duration-300">
                                        <div className="flex items-center gap-3 border-b border-slate-100 pb-2">
                                            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                                                <Users size={16} />
                                            </div>
                                            <h4 className="text-base font-bold text-slate-800">Teacher Details</h4>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="space-y-1.5">
                                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Full Name</label>
                                                <input type="text" name="full_name" value={(previewStudent as any).full_name || ''} onChange={handlePreviewFieldChange} className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-bold text-slate-800 transition-all" placeholder="Full Name" />
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Designation</label>
                                                <input type="text" name="designation" value={(previewStudent as any).designation || ''} onChange={handlePreviewFieldChange} className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-bold text-slate-800 transition-all" placeholder="Designation" />
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Date of Birth</label>
                                                <input type="date" name="dob" value={(previewStudent as any).dob || ''} onChange={handlePreviewFieldChange} className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-bold text-slate-800 transition-all" />
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Mobile Number</label>
                                                <input type="text" name="mobile_number" value={(previewStudent as any).mobile_number || ''} onChange={handlePreviewFieldChange} className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-bold text-slate-800 transition-all" placeholder="Mobile Number" />
                                            </div>
                                            <div className="space-y-1.5 md:col-span-2">
                                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Address</label>
                                                <textarea name="address" value={(previewStudent as any).address || ''} onChange={(e: any) => handlePreviewFieldChange(e)} className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-bold text-slate-800 min-h-[80px]" placeholder="Address" />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Admission Payload Fields */}
                                {previewType !== 'idcard_teacher' && (
                                    <>
                                        <div className="space-y-4 animate-in slide-in-from-top-2 duration-300">
                                            <div className="flex items-center gap-3 border-b border-slate-100 pb-2">
                                                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                                                    <GraduationCap size={16} />
                                                </div>
                                                <h4 className="text-base font-bold text-slate-800">Academic Target Details</h4>
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                {[
                                                    { label: 'GRN Number', name: 'grn', placeholder: 'Enter GRN' },
                                                    { label: 'Admission Date', name: 'admission_date', placeholder: 'DD/MM/YYYY' },
                                                    { label: 'Current Standard', name: 'current_standard', placeholder: 'Standard/Grade' },
                                                    { label: 'Student UID', name: 'student_uid', placeholder: 'Enter UID' },
                                                    { label: 'Current Division', name: 'current_division', placeholder: 'Section/Division' },
                                                    { label: 'Current Roll No.', name: 'current_roll_number', placeholder: 'Roll No.' },
                                                    { label: 'APAAR ID', name: 'apar_id', placeholder: 'ID' },
                                                    { label: 'PEN Number', name: 'pen_number', placeholder: 'ID' },
                                                    { label: 'Admission Type', name: 'admission_type', placeholder: 'Regular/RTE' },
                                                    { label: 'Fees Structure', name: 'fees_structure', placeholder: 'Full/Partial' },
                                                    { label: 'First Admitted Class', name: 'first_admitted_into', placeholder: 'Class' },
                                                    { label: 'Last Attended School', name: 'last_attended_school', placeholder: 'School Name', marathiName: 'last_attended_school_marathi', marathiLabel: 'Last Attended School (Marathi)' },
                                                    { label: 'Last School Grade', name: 'last_school_grade', placeholder: 'Grade' },
                                                ].map((f) => (
                                                    <React.Fragment key={f.name}>
                                                        <div className="space-y-1.5">
                                                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{f.label}</label>
                                                            {f.name === 'current_standard' ? (
                                                                <select
                                                                    name={f.name}
                                                                    value={(previewStudent as any)[f.name] || ''}
                                                                    onChange={handlePreviewFieldChange}
                                                                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-bold text-slate-800 transition-all appearance-none cursor-pointer"
                                                                >
                                                                    <option value="">Select Standard</option>
                                                                    {STANDARDS.map(std => (
                                                                        <option key={std} value={std}>{std}</option>
                                                                    ))}
                                                                </select>
                                                            ) : (
                                                                <input
                                                                    type="text" name={f.name} value={(previewStudent as any)[f.name] || ''} onChange={handlePreviewFieldChange}
                                                                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-bold text-slate-800 transition-all"
                                                                    placeholder={f.placeholder}
                                                                />
                                                            )}
                                                        </div>
                                                        {schoolDetails?.school_language?.toLowerCase() === 'marathi' && f.marathiName && (
                                                            <div className="space-y-2">
                                                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{f.marathiLabel}</label>
                                                                <input
                                                                    type="text" name={f.marathiName}
                                                                    value={(previewStudent as any)?.lingual_details?.[f.marathiName] || ''}
                                                                    onChange={handlePreviewLingualChange}
                                                                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-bold text-slate-800 transition-all"
                                                                    placeholder={`${f.placeholder} (मराठी)`}
                                                                />
                                                            </div>
                                                        )}
                                                    </React.Fragment>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Personal Details */}
                                        <div className="space-y-4 mt-8">
                                            <div className="flex items-center gap-3 border-b border-slate-100 pb-2">
                                                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                                                    <Users size={16} />
                                                </div>
                                                <h4 className="text-base font-bold text-slate-800">Personal Data</h4>
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                {[
                                                    { label: 'Full Name', name: 'full_name', placeholder: 'Full Name', marathiName: 'full_name_marathi', marathiLabel: 'Full Name (Marathi)' },
                                                    { label: 'Date of Birth', name: 'dob', placeholder: 'DD-MM-YYYY', marathiName: 'dob_words_marathi', marathiLabel: "Date of Birth (in Words)" },
                                                    { label: 'Aadhaar Number', name: 'aadhaar_number', placeholder: '12 digits' },
                                                    { label: 'Mobile (Self)', name: 'mobile_number_self', placeholder: '10 digit number' },
                                                    { label: 'Mobile (Guardian)', name: 'mobile_number_guardian', placeholder: '10 digit number' },
                                                    { label: 'Father\'s Name', name: 'fathers_name', placeholder: 'Father Name', marathiName: 'fathers_name_marathi', marathiLabel: "Father's Name (Marathi)" },
                                                    { label: 'Mother\'s Name', name: 'mothers_name', placeholder: 'Mother Name', marathiName: 'mothers_name_marathi', marathiLabel: "Mother's Name (Marathi)" },
                                                    { label: 'Religion', name: 'religion', placeholder: 'Religion', marathiName: 'religion_marathi', marathiLabel: 'Religion (Marathi)' },
                                                    { label: 'Caste', name: 'caste', placeholder: 'Caste', marathiName: 'caste_marathi', marathiLabel: 'Caste (Marathi)' },
                                                    { label: 'Blood Group', name: 'blood_group', placeholder: 'e.g. O+' },
                                                    { label: 'Mother Tongue', name: 'mother_tongue', placeholder: 'Language', marathiName: 'mother_tongue_marathi', marathiLabel: 'Mother Tongue (Marathi)' },
                                                    { label: 'Birth Place', name: 'birth_place', placeholder: 'City/Village', marathiName: 'birth_place_marathi', marathiLabel: 'Birth Place (Marathi)' },
                                                    { label: 'Nationality', name: 'nationality', placeholder: 'Indian' },
                                                    { label: 'State', name: 'state', placeholder: 'Maharashtra' },
                                                    { label: 'Email ID', name: 'email_id', placeholder: '@gmail.com' },
                                                    { label: 'Disability', name: 'disability', placeholder: 'Yes/No' },
                                                    { label: 'Disability Type', name: 'disability_type', placeholder: 'Type' },
                                                ].map((f) => (
                                                    <React.Fragment key={f.name}>
                                                        <div className="space-y-1.5">
                                                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{f.label}</label>
                                                            <input
                                                                type="text" name={f.name} value={(previewStudent as any)[f.name] || ''} onChange={handlePreviewFieldChange}
                                                                className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-bold text-slate-800 transition-all"
                                                                placeholder={f.placeholder}
                                                            />
                                                        </div>
                                                        {schoolDetails?.school_language?.toLowerCase() === 'marathi' && f.marathiName && (
                                                            <div className="space-y-2">
                                                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{f.marathiLabel}</label>
                                                                <input
                                                                    type="text" name={f.marathiName}
                                                                    value={(previewStudent as any)?.lingual_details?.[f.marathiName] || ''}
                                                                    onChange={handlePreviewLingualChange}
                                                                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-bold text-slate-800 transition-all"
                                                                    placeholder={`${f.placeholder} (मराठी)`}
                                                                />
                                                            </div>
                                                        )}
                                                    </React.Fragment>
                                                ))}
                                                <div className="space-y-1.5 md:col-span-2">
                                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Permanent Address</label>
                                                    <textarea
                                                        name="permanent_address" value={(previewStudent as any).permanent_address || ''} onChange={(e: any) => handlePreviewFieldChange(e)}
                                                        className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-bold text-slate-800 min-h-[80px]"
                                                    />
                                                </div>
                                                {schoolDetails?.school_language?.toLowerCase() === 'marathi' && (
                                                    <div className="space-y-1.5 md:col-span-2">
                                                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Permanent Address (Marathi)</label>
                                                        <textarea
                                                            name="permanent_address_marathi"
                                                            value={(previewStudent as any)?.lingual_details?.permanent_address_marathi || ''}
                                                            onChange={handlePreviewLingualChange}
                                                            className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-bold text-slate-800 min-h-[80px]"
                                                        />
                                                    </div>
                                                )}
                                                <div className="space-y-1.5 md:col-span-2">
                                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Local Address</label>
                                                    <textarea
                                                        name="local_address" value={(previewStudent as any).local_address || ''} onChange={(e: any) => handlePreviewFieldChange(e)}
                                                        className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-bold text-slate-800 min-h-[80px]"
                                                    />
                                                </div>
                                                {schoolDetails?.school_language?.toLowerCase() === 'marathi' && (
                                                    <div className="space-y-1.5 md:col-span-2">
                                                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Local Address (Marathi)</label>
                                                        <textarea
                                                            name="local_address_marathi"
                                                            value={(previewStudent as any)?.lingual_details?.local_address_marathi || ''}
                                                            onChange={handlePreviewLingualChange}
                                                            className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-bold text-slate-800 min-h-[80px]"
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>

                            {/* Sticky Footer */}
                            <div className="p-6 bg-white border-t border-slate-100 flex items-center justify-between shadow-[0_-10px_20px_-10px_rgba(0,0,0,0.05)]">
                                <button
                                    onClick={() => { setIsPreviewModalActive(false); stopCamera(); }}
                                    className="px-6 py-3.5 rounded-2xl text-slate-500 font-bold text-sm hover:bg-slate-50 transition-all"
                                >
                                    Cancel
                                </button>
                                <div className="flex gap-3">
                                    <button
                                        onClick={handleUpdateAndPreview}
                                        disabled={isPreviewUpdating}
                                        className="px-6 py-3.5 bg-slate-100 hover:bg-indigo-50 text-indigo-700 disabled:opacity-50 font-bold rounded-2xl transition-all shadow-sm flex items-center gap-2 text-sm"
                                    >
                                        {isPreviewUpdating ? <Loader2 className="animate-spin" size={18} /> : <><Save size={18} /> Update Details</>}
                                    </button>
                                    {activeTemplate ? (
                                        <button
                                            onClick={handleDownloadDynamicPdf}
                                            disabled={isPreviewUpdating}
                                            className="px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl transition-all shadow-xl shadow-indigo-200 flex items-center gap-2 text-sm"
                                        >
                                            {isPreviewUpdating ? <Loader2 className="animate-spin" size={18} /> : <><FileDown size={18} /> Download PDF</>}
                                        </button>
                                    ) : (
                                        <button
                                            onClick={handleDownloadStaticPdf}
                                            disabled={isPreviewUpdating || !previewUrl}
                                            className={`px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl transition-all shadow-xl shadow-indigo-200 flex items-center gap-2 text-sm ${(!previewUrl || isPreviewUpdating) ? 'opacity-50 cursor-not-allowed' : ''}`}
                                        >
                                            {isPreviewUpdating ? <Loader2 className="animate-spin" size={18} /> : <><FileDown size={18} /> Download </>}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            {/* Photo Crop Modal */}
            {isCropModalOpen && tempImage && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-md" />
                    <div className="bg-white rounded-[32px] w-full max-w-2xl overflow-hidden relative shadow-2xl animate-in zoom-in duration-300">
                        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                            <div>
                                <h3 className="text-xl font-black text-slate-900">{previewType === 'idcard_teacher' ? 'Crop Teacher Photo' : 'Crop Student Photo'}</h3>
                                <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mt-1">Adjust position and zoom for ID card</p>
                            </div>
                            <button
                                onClick={() => { setIsCropModalOpen(false); setTempImage(null); }}
                                className="p-2 hover:bg-slate-100 rounded-full text-slate-400 transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="relative h-[400px] bg-slate-900">
                            <Cropper
                                image={tempImage}
                                crop={crop}
                                zoom={zoom}
                                aspect={aspectRatio}
                                onCropChange={setCrop}
                                onCropComplete={onCropComplete}
                                onZoomChange={setZoom}
                            />
                        </div>

                        <div className="p-8 space-y-8 bg-white">
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Aspect Ratio</span>
                                    <span className="text-xs font-black text-indigo-600 uppercase">
                                        {aspectRatio === 3 / 4 ? 'Portrait (3:4)' : aspectRatio === 1 ? 'Square (1:1)' : aspectRatio === 4 / 3 ? 'Landscape (4:3)' : 'Free Crop'}
                                    </span>
                                </div>
                                <div className="grid grid-cols-4 gap-2">
                                    {[
                                        { label: '3:4', value: 3 / 4 },
                                        { label: '1:1', value: 1 },
                                        { label: '4:3', value: 4 / 3 },
                                        { label: 'Free', value: undefined }
                                    ].map((opt) => (
                                        <button
                                            key={opt.label}
                                            onClick={() => setAspectRatio(opt.value)}
                                            className={`py-2 rounded-xl text-xs font-bold transition-all border ${aspectRatio === opt.value
                                                ? 'bg-indigo-600 text-white border-indigo-600 shadow-md'
                                                : 'bg-slate-50 text-slate-600 border-slate-100 hover:border-indigo-200'
                                                }`}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Zoom Level</span>
                                    <span className="text-sm font-black text-indigo-600">{Math.round(zoom * 100)}%</span>
                                </div>
                                <input
                                    type="range"
                                    value={zoom}
                                    min={1}
                                    max={3}
                                    step={0.01}
                                    aria-labelledby="Zoom"
                                    onChange={(e) => setZoom(Number(e.target.value))}
                                    className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                                />
                            </div>

                            <div className="flex gap-3">
                                <button
                                    onClick={() => { setIsCropModalOpen(false); setTempImage(null); }}
                                    className="flex-1 px-6 py-4 rounded-2xl text-slate-500 font-bold text-sm bg-slate-50 hover:bg-slate-100 transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSaveCrop}
                                    disabled={isCropping}
                                    className="flex-[2] bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold py-4 rounded-2xl shadow-xl shadow-indigo-100 transition-all flex items-center justify-center gap-2"
                                >
                                    {isCropping ? <Loader2 className="animate-spin" size={20} /> : <><Check size={20} /> Apply Crop</>}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            {/* Teacher Add/Edit Modal */}
            {isTeacherModalOpen && selectedTeacher && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsTeacherModalOpen(false)} />
                    <div className="bg-white rounded-[32px] w-full max-w-xl relative shadow-2xl flex flex-col max-h-[90vh]">
                        <div className="p-8 border-b border-slate-50 flex items-center justify-between shrink-0">
                            <div>
                                <h3 className="text-2xl font-black text-slate-900 leading-tight">
                                    {selectedTeacher.id ? 'Edit Teacher Details' : 'Add New Teacher'}
                                </h3>
                                <p className="text-slate-500 font-medium text-sm">Enter the personal and institutional details below</p>
                            </div>
                            <button onClick={() => setIsTeacherModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleTeacherSubmit} className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Full Name *</label>
                                <input
                                    type="text"
                                    required
                                    value={selectedTeacher.full_name || ''}
                                    onChange={(e) => setSelectedTeacher({ ...selectedTeacher, full_name: e.target.value })}
                                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-medium text-slate-900 transition-all"
                                    placeholder="Enter full name"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Designation</label>
                                    <input
                                        type="text"
                                        value={selectedTeacher.designation || ''}
                                        onChange={(e) => setSelectedTeacher({ ...selectedTeacher, designation: e.target.value })}
                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-medium text-slate-900 transition-all"
                                        placeholder="e.g. Teacher, Clerk"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Date of Birth</label>
                                    <input
                                        type="text"
                                        value={selectedTeacher.dob || ''}
                                        onChange={(e) => setSelectedTeacher({ ...selectedTeacher, dob: e.target.value })}
                                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-medium text-slate-900 transition-all"
                                        placeholder="DD-MM-YYYY"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Mobile Number</label>
                                <input
                                    type="text"
                                    value={selectedTeacher.mobile_number || ''}
                                    onChange={(e) => setSelectedTeacher({ ...selectedTeacher, mobile_number: e.target.value })}
                                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-medium text-slate-900 transition-all"
                                    placeholder="10-digit mobile number"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Address</label>
                                <textarea
                                    value={selectedTeacher.address || ''}
                                    onChange={(e) => setSelectedTeacher({ ...selectedTeacher, address: e.target.value })}
                                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-medium text-slate-900 transition-all min-h-[100px]"
                                    placeholder="Enter full residential address"
                                />
                            </div>

                            <div className="pt-4 border-t border-slate-50 flex items-center justify-end gap-3 shrink-0">
                                <button
                                    type="button"
                                    onClick={() => setIsTeacherModalOpen(false)}
                                    className="px-6 py-3.5 rounded-2xl text-slate-500 font-bold text-sm hover:bg-slate-50 transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={teacherSubmitting}
                                    className="px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white disabled:bg-indigo-400 font-bold rounded-2xl transition-all shadow-xl shadow-indigo-100 flex items-center gap-2 text-sm"
                                >
                                    {teacherSubmitting ? <Loader2 className="animate-spin" size={18} /> : <><Save size={18} /> Save Details</>}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export const SchoolAdminDashboardPage = SchoolAdminDashboard;
