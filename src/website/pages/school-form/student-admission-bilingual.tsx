import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
    schoolFormService,
    SchoolDetails,
    AdmissionPayloadLingual,
    AadhaarExtractedData,
    TransferCertificateExtractedData,
    CertificateTemplate,
} from '../../../services/school-form.service';
import toast from 'react-hot-toast';
import {
    Upload,
    User,
    AlertCircle,
    Loader2,
    FileText,
    CheckCircle,
    ArrowLeft,
    School,
    GraduationCap,
    Camera,
    X,
    RotateCw,
    Download,
} from 'lucide-react';



const GRADES = [
    'Nursery', 'LKG', 'UKG',
    '1st Standard', '2nd Standard', '3rd Standard', '4th Standard', '5th Standard',
    '6th Standard', '7th Standard', '8th Standard', '9th Standard', '10th Standard',
];

const CATEGORIES = ['General', 'OBC', 'SC', 'ST', 'EWS', 'VJ-A', 'NT-A', 'NT-B', 'NT-C', 'NT-D', 'SBC'];

const RELIGIONS = [
    'Hindu', 'ISLAM', 'Muslim', 'Christian', 'Sikh', 'Buddhist', 'Jain', 'Parsi', 'Other',
];

const emptyForm: AdmissionPayloadLingual = {
    full_name: '',
    gender: '',
    aadhaar_number: '',
    dob: '',
    permanent_address: '',
    pincode: '',
    mothers_name: '',
    fathers_name: '',
    local_address: '',
    mobile_number_self: '',
    mobile_number_guardian: '',
    religion: '',
    caste: '',
    category: '',
    grade_admission_desired: '',
    declaration_accepted: false,
    blood_group: '',
    mother_tongue: '',
    disability: '',
    email_id: '',
    birth_place: '',
    grn: '',
    admission_type: '',
    first_admitted_into: '',
    current_standard: '',
    fees_structure: '',
    student_id: '',
    board_registration_no: '',
    current_division: '',
    current_roll_number: '',
    apar_id: '',
    pen_number: '',
    last_attended_school: '',
    last_school_grade: '',
    state: 'Maharashtra',
    nationality: 'Indian',

    admission_date: new Date().toLocaleDateString('en-GB'), // DD/MM/YYYY
    parent_occupation: '',
    birth_place_taluka: '',
    birth_place_district: '',
    guardian_relation_with_student: '',
    lingual_details: {
        full_name_marathi: '',
        mothers_name_marathi: '',
        fathers_name_marathi: '',
        permanent_address_marathi: '',
        local_address_marathi: '',
        birth_place_marathi: '',
        caste_marathi: '',
        religion_marathi: '',
        mother_tongue_marathi: '',
        last_attended_school_marathi: '',
        parent_occupation_marathi: '',
        dob_words_marathi: '',
        birth_place_taluka_marathi: '',
        birth_place_district_marathi: '',
        guardian_relation_with_student_marathi: ''
    }
};

type UploadStep = 'idle' | 'uploading' | 'done';

// ─── Sub-components ───────────────────────────────────────────────────────────

function FormField({
    label,
    required,
    children,
    half,
}: {
    label: string;
    required?: boolean;
    children: React.ReactNode;
    half?: boolean;
}) {
    return (
        <div className={half ? '' : 'md:col-span-2'}>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                {label} {required && <span className="text-rose-500">*</span>}
            </label>
            {children}
        </div>
    );
}

const inputCls = "w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all font-medium text-slate-700 placeholder:text-slate-400";
const selectCls = `${inputCls} appearance-none cursor-pointer`;

// ─── Main Component ────────────────────────────────────────────────────────────

export const StudentAdmissionBilingualPage: React.FC = () => {
    const { schoolId } = useParams<{ schoolId: string }>();
    const [schoolDetails, setSchoolDetails] = useState<SchoolDetails | null>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isReviewing, setIsReviewing] = useState(false);
    const [submittedId, setSubmittedId] = useState<{ numeric_id: number; alphanumeric_id: string } | null>(null);
    const [admissionTemplate, setAdmissionTemplate] = useState<CertificateTemplate | null>(null);

    // Admission choice state
    const [admissionChoice, setAdmissionChoice] = useState<'new' | 'transfer' | 'old' | null>(null);

    // Aadhaar upload state
    const [uploadStep, setUploadStep] = useState<UploadStep>('idle');
    const [aadhaarFront, setAadhaarFront] = useState<File | null>(null);
    const [aadhaarBack, setAadhaarBack] = useState<File | null>(null);
    const [tcFile, setTcFile] = useState<File | null>(null);
    const [admissionFormFile, setAdmissionFormFile] = useState<File | null>(null);
    const [extractedData, setExtractedData] = useState<AadhaarExtractedData | null>(null);
    const [aadhaarError, setAadhaarError] = useState('');
    const frontInputRef = useRef<HTMLInputElement>(null);
    const backInputRef = useRef<HTMLInputElement>(null);
    const tcInputRef = useRef<HTMLInputElement>(null);
    const admissionFormInputRef = useRef<HTMLInputElement>(null);
    const applicationRef = useRef<HTMLDivElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const transliterationTimerRef = useRef<{ [key: string]: NodeJS.Timeout }>({});

    // Camera states
    const [isCameraActive, setIsCameraActive] = useState(false);
    const [activeCaptureType, setActiveCaptureType] = useState<'front' | 'back' | 'tc' | 'admission_form' | null>(null);
    const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);

    const [pdfBlobUrl, setPdfBlobUrl] = useState<string | null>(null);

    const [formData, setFormData] = useState<AdmissionPayloadLingual>(emptyForm);
    const [dobDay, setDobDay] = useState('');
    const [dobMonth, setDobMonth] = useState('');
    const [dobYear, setDobYear] = useState('');
    const [sameAddress, setSameAddress] = useState(false);

    // ── Effects ───────────────────────────────────────────────────────────────

    useEffect(() => {
        if (!schoolId) return;
        setLoading(true);

        Promise.all([
            schoolFormService.getSchoolDetails(schoolId),
            schoolFormService.getTemplatesBySchool(schoolId)
        ])
            .then(([details, templates]) => {
                setSchoolDetails(details);
                // Find the active admission form template
                const template = templates.find(t => t.template_type === 'admission_form' && t.is_active);
                setAdmissionTemplate(template || null);
            })
            .catch(() => toast.error('Failed to load school details or templates'))
            .finally(() => setLoading(false));
    }, [schoolId]);




    // sync DOB back into formData
    useEffect(() => {
        if (dobDay && dobMonth && dobYear) {
            setFormData((prev) => ({
                ...prev,
                dob: `${dobDay}/${dobMonth}/${dobYear}`,
            }));
        }
    }, [dobDay, dobMonth, dobYear]);

    // address syncing
    useEffect(() => {
        if (sameAddress) {
            setFormData(prev => ({ ...prev, local_address: prev.permanent_address }));
        }
    }, [sameAddress, formData.permanent_address]);

    // Clear admission_date for Transfer and Old Students
    useEffect(() => {
        if (admissionChoice === 'transfer' || admissionChoice === 'old') {
            setFormData(prev => ({ ...prev, admission_date: '' }));
        } else if (admissionChoice === 'new') {
            setFormData(prev => ({ ...prev, admission_date: new Date().toLocaleDateString('en-GB') }));
        }
    }, [admissionChoice]);

    // ── Handlers ──────────────────────────────────────────────────────────────

    const handleTransliteration = async (englishText: string, marathiKey: string) => {
        if (!englishText) {
            setFormData(prev => ({
                ...prev,
                lingual_details: { ...(prev.lingual_details || {}), [marathiKey]: '' }
            }));
            return;
        }

        if (schoolDetails?.school_language?.toLowerCase() !== 'marathi') return;

        try {
            const transliterated = await schoolFormService.transliterate(englishText, 'mr');
            setFormData(prev => ({
                ...prev,
                lingual_details: { ...(prev.lingual_details || {}), [marathiKey]: transliterated }
            }));
        } catch (error) {
            console.error('Transliteration failed:', error);
        }
    };

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
    ) => {
        const { name, value, type } = e.target;
        const checked = (e.target as HTMLInputElement).checked;
        setFormData((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));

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
            'birth_place_taluka': 'birth_place_taluka_marathi',
            'birth_place_district': 'birth_place_district_marathi',
            'guardian_relation_with_student': 'guardian_relation_with_student_marathi',
            'last_attended_school': 'last_attended_school_marathi',
        };

        const marathiKey = marathiKeyMap[name];
        if (marathiKey && schoolDetails?.school_language?.toLowerCase() === 'marathi') {
            if (transliterationTimerRef.current[marathiKey]) {
                clearTimeout(transliterationTimerRef.current[marathiKey]);
            }

            if (value === '') {
                setFormData(prev => ({
                    ...prev,
                    lingual_details: { ...(prev.lingual_details || {}), [marathiKey]: '' }
                }));
            } else if (value.endsWith(' ')) {
                // Transliterate immediately when space is pressed
                handleTransliteration(value, marathiKey);
            } else {
                // Debounce while typing (400ms)
                transliterationTimerRef.current[marathiKey] = setTimeout(() => {
                    handleTransliteration(value, marathiKey);
                }, 400);
            }
        }
    };

    const handleLingualChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            lingual_details: {
                ...(prev.lingual_details || {}),
                [name]: value
            }
        }));
    };

    const handleFrontSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        if (files.length > 0) setAadhaarFront(files[0]);
        setAadhaarError('');
    };

    const handleBackSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        if (files.length > 0) setAadhaarBack(files[0]);
        setAadhaarError('');
    };

    const handleTcSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        if (files.length > 0) setTcFile(files[0]);
        setAadhaarError('');
    };

    const handleAdmissionFormSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        if (files.length > 0) setAdmissionFormFile(files[0]);
        setAadhaarError('');
    };

    const removeFront = () => {
        setAadhaarFront(null);
        if (frontInputRef.current) frontInputRef.current.value = '';
    };

    const removeBack = () => {
        setAadhaarBack(null);
        if (backInputRef.current) backInputRef.current.value = '';
    };

    const removeTc = () => {
        setTcFile(null);
        if (tcInputRef.current) tcInputRef.current.value = '';
    };

    const removeAdmissionForm = () => {
        setAdmissionFormFile(null);
        if (admissionFormInputRef.current) admissionFormInputRef.current.value = '';
    };

    // ── Camera Handlers ───────────────────────────────────────────────────────

    // Attach stream to video element when it becomes available
    useEffect(() => {
        if (isCameraActive && videoRef.current && cameraStream) {
            videoRef.current.srcObject = cameraStream;
        }
    }, [isCameraActive, cameraStream]);

    const startCamera = async (type: 'front' | 'back' | 'tc' | 'admission_form') => {
        setActiveCaptureType(type);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: 'environment', // Always try back camera
                    width: { ideal: 1920 },
                    height: { ideal: 1080 }
                }
            });
            setCameraStream(stream);
            setIsCameraActive(true);
        } catch (err) {
            console.error('Camera error:', err);
            toast.error('Could not access camera. Please check permissions.');
        }
    };

    const stopCamera = () => {
        if (cameraStream) {
            cameraStream.getTracks().forEach(track => track.stop());
            setCameraStream(null);
        }
        setIsCameraActive(false);
        setActiveCaptureType(null);
    };

    const dataURLtoFile = (dataurl: string, filename: string) => {
        const arr = dataurl.split(',');
        const mimeMatch = arr[0].match(/:(.*?);/);
        const mime = mimeMatch ? mimeMatch[1] : 'image/png';
        const bstr = atob(arr[1]);
        let n = bstr.length;
        const u8arr = new Uint8Array(n);
        while (n--) {
            u8arr[n] = bstr.charCodeAt(n);
        }
        return new File([u8arr], filename, { type: mime });
    };

    const capturePhoto = () => {
        if (!videoRef.current || !canvasRef.current || !activeCaptureType) return;

        const video = videoRef.current;
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');

        if (context) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            context.drawImage(video, 0, 0, canvas.width, canvas.height);

            const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
            const filename = `${activeCaptureType}_${Date.now()}.jpg`;
            const file = dataURLtoFile(dataUrl, filename);

            if (activeCaptureType === 'front') setAadhaarFront(file);
            else if (activeCaptureType === 'back') setAadhaarBack(file);
            else if (activeCaptureType === 'tc') setTcFile(file);
            else if (activeCaptureType === 'admission_form') setAdmissionFormFile(file);

            setAadhaarError('');
            stopCamera();
            toast.success('Photo captured!');
        }
    };

    const handleExtract = async () => {
        if (!aadhaarFront) {
            setAadhaarError('Please upload at least the front side of the Aadhaar card.');
            return;
        }

        if (admissionChoice === 'transfer' && !tcFile) {
            setAadhaarError('Please upload the Transfer Certificate.');
            return;
        }

        if (admissionChoice === 'old' && !admissionFormFile) {
            setAadhaarError('Please upload the physical Admission Form.');
            return;
        }

        setUploadStep('uploading');
        setAadhaarError('');

        try {
            let mergedData: Partial<AdmissionPayloadLingual> = {};

            if (admissionChoice === 'old') {
                // Call brand new extractOldStudentData method
                const result = await schoolFormService.extractOldStudentData(aadhaarFront, aadhaarBack, admissionFormFile!);

                const aadhaar = result.aadhaar || {};
                const form = result.admission_form || {};

                // Merge: prefer fields extracted from the handwritten Admission Form,
                // fallback/supplement with values from Aadhaar
                mergedData = {
                    full_name: form.full_name || aadhaar.full_name || '',
                    gender: aadhaar.gender || '',
                    aadhaar_number: aadhaar.aadhaarnumber || '',
                    dob: form.dob || aadhaar.dob || '',
                    permanent_address: aadhaar.fulladdress || '',
                    pincode: aadhaar.pincode || '',
                    mothers_name: form.mothers_name || '',
                    fathers_name: form.fathers_name || '',
                    local_address: form.local_address || '',
                    mobile_number_self: form.mobile_number_self || '',
                    mobile_number_guardian: form.mobile_number_guardian || '',
                    religion: form.religion || '',
                    caste: form.caste || '',
                    category: form.category || '',
                    grade_admission_desired: form.grade_admission_desired || '',
                    blood_group: form.blood_group || '',
                    mother_tongue: form.mother_tongue || '',
                    disability: form.disability || '',
                    email_id: form.email_id || '',
                    birth_place: form.birth_place || '',
                    last_attended_school: form.last_attended_school || '',
                    last_school_grade: form.last_school_grade || '',
                    pen_number: form.student_id || '',
                    parent_occupation: form.parent_occupation || '',
                    student_id: form.student_admission_number || '',
                    admission_type: 'Old Student Admission',
                    lingual_details: {
                        full_name_marathi: form.full_name_marathi || aadhaar.full_name_marathi || '',
                        permanent_address_marathi: aadhaar.fulladdress_marathi || '',
                        local_address_marathi: form.local_address_marathi || form.permanent_address_marathi || aadhaar.permanent_address_marathi || '',
                        mothers_name_marathi: form.mothers_name_marathi || '',
                        fathers_name_marathi: form.fathers_name_marathi || aadhaar.fathers_name_marathi || '',
                        birth_place_marathi: form.birth_place_marathi || '',
                        caste_marathi: form.caste_marathi || '',
                        religion_marathi: form.religion_marathi || '',
                        mother_tongue_marathi: form.mother_tongue_marathi || '',
                        last_attended_school_marathi: form.last_attended_school_marathi || '',
                        parent_occupation_marathi: form.parent_occupation_marathi || '',
                        dob_words_marathi: form.dob_words_marathi || '',
                    }
                };

                // Normalize Gender string format
                if (mergedData.gender) {
                    const g = mergedData.gender.toLowerCase();
                    if (g.startsWith('f')) mergedData.gender = 'Female';
                    else if (g.startsWith('m')) mergedData.gender = 'Male';
                    else mergedData.gender = 'Other';
                }
            } else {
                // 1. Process Aadhaar
                const adhaarFiles = [aadhaarFront, aadhaarBack].filter(Boolean) as File[];
                const adhaarData = await schoolFormService.extractAadhaarData(adhaarFiles, true);
                setExtractedData(adhaarData);

                mergedData = {
                    full_name: adhaarData.full_name,
                    gender: adhaarData.gender?.toLowerCase().startsWith('f') ? 'Female' : adhaarData.gender?.toLowerCase().startsWith('m') ? 'Male' : '',
                    aadhaar_number: adhaarData.aadhaar_number,
                    dob: adhaarData.dob,
                    permanent_address: adhaarData.permanent_address,
                    pincode: adhaarData.pincode,
                    fathers_name: adhaarData.fathersname,
                    admission_type: admissionChoice === 'new' ? 'New Admission' : 'Transfered Student',
                    lingual_details: {
                        full_name_marathi: adhaarData.full_name_marathi || '',
                        permanent_address_marathi: adhaarData.permanent_address_marathi || '',
                        fathers_name_marathi: adhaarData.fathers_name_marathi || '',
                    }
                };

                // 2. Process TC if applicable
                if (admissionChoice === 'transfer' && tcFile) {
                    const tcData = await schoolFormService.extractTransferCertificateData([tcFile], true);
                    mergedData = {
                        ...mergedData,
                        //full_name: tcData.fullname || mergedData.full_name,
                        religion: tcData.religion || mergedData.religion,
                        caste: tcData.caste || mergedData.caste,
                        //fathers_name: tcData.fathersname || mergedData.fathers_name,
                        mothers_name: tcData.mothersname,
                        birth_place: tcData.placeofbirth,
                        aadhaar_number: mergedData.aadhaar_number,
                        //last_school_grade: tcData.previous_school_grade,
                        //last_attended_school: tcData.previous_school_name,
                        pen_number: tcData.pennumber,
                        dob: tcData.dateofbirth || mergedData.dob,
                        lingual_details: {
                            ...(mergedData.lingual_details || {}),
                            //full_name_marathi: tcData.fullname_marathi || mergedData.lingual_details?.full_name_marathi || '',
                            religion_marathi: tcData.religion_marathi || '',
                            caste_marathi: tcData.caste_marathi || '',
                            //fathers_name_marathi: tcData.fathersname_marathi || mergedData.lingual_details?.fathers_name_marathi || '',
                            mothers_name_marathi: tcData.mothersname_marathi || '',
                            birth_place_marathi: tcData.placeofbirth_marathi || '',
                            //last_attended_school_marathi: tcData.previous_school_name_marathi || '',
                            dob_words_marathi: tcData.dob_words_marathi || '',
                        }
                    };
                }
            }

            // Pre-fill form
            setFormData((prev) => ({ ...prev, ...mergedData }));

            // Parse DOB parts for internal state
            const dobToUse = mergedData.dob || '';
            const [day, month, year] = dobToUse.split(/[/\- ]/);
            if (day) setDobDay(day.padStart(2, '0'));
            if (month) setDobMonth(month.padStart(2, '0'));
            if (year) setDobYear(year);

            setUploadStep('done');
            toast.success('Data extracted successfully!');
        } catch (error) {
            console.error('Extraction failed:', error);
            setUploadStep('idle');
            setAadhaarError('Failed to extract data. Please try again.');
            toast.error('Extraction failed');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!schoolId) return;

        if (!formData.declaration_accepted) {
            toast.error('Please accept the declaration to proceed.');
            return;
        }

        if (!isReviewing) {
            setIsReviewing(true);
            window.scrollTo({ top: 300, behavior: 'smooth' });
            toast.success("Please review your details before final submission.");
            return;
        }

        setSubmitting(true);
        try {
            const result = await schoolFormService.submitAdmission(schoolId, formData);
            setSubmittedId({ numeric_id: result.numeric_id, alphanumeric_id: result.alphanumeric_id });
            setIsSubmitted(true);
            setIsReviewing(false);
            toast.success('Admission form submitted successfully!');
        } catch {
            toast.error('Failed to submit admission form');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDownloadPdf = async () => {
        if (!schoolDetails || !submittedId) return;

        setSubmitting(true);
        try {
            let url: string | null = null;

            // Prepare data for rendering
            // Convert school logo to base64 for Puppeteer rendering
            const logoPath = schoolDetails.logo_image_name
                ? `/school-logos/${schoolDetails.logo_image_name}`
                : '/school-logos/school_logo.png';
            const schoolLogoBase64 = await schoolFormService.convertAssetToBase64(logoPath);

            const dataToRender = {
                ...formData,
                numeric_id: submittedId.numeric_id,
                alphanumeric_id: submittedId.alphanumeric_id,
                school: schoolDetails,
                school_logo_base64: schoolLogoBase64,
                // Checkbox logic for Gender
                gender_male_class: formData.gender?.toLowerCase() === 'male' ? 'checked' : '',
                gender_female_class: formData.gender?.toLowerCase() === 'female' ? 'checked' : '',
                // Checkbox logic for Category
                cat_sc_class: formData.category === 'SC' ? 'checked' : '',
                cat_st_class: formData.category === 'ST' ? 'checked' : '',
                cat_obc_class: formData.category === 'OBC' ? 'checked' : '',
                cat_gen_class: formData.category === 'GEN' ? 'checked' : '',
                cat_oth_class: (formData.category && !['SC', 'ST', 'OBC', 'GEN'].includes(formData.category)) ? 'checked' : '',
                // Checkbox logic for Disability
                dis_yes_class: formData.disability === 'Yes' ? 'checked' : '',
                dis_no_class: formData.disability === 'No' ? 'checked' : '',
            };

            if (admissionTemplate) {
                // Path 1: Dynamic Template from Database
                const renderedHtml = schoolFormService.renderHtmlTemplate(admissionTemplate.html_content, dataToRender);
                url = await schoolFormService.generateHighQualityPdf(renderedHtml, admissionTemplate.page_size);
            } else {
                // Path 2: Fallback to hardcoded service (or you can keep it as the original link)
                // url = await schoolFormService.generateAdmissionPdf(schoolDetails, formData);

                // For now, if no template, we'll use the original backend link approach or show an error
                toast.error("No admission form template found for this school.");
                setSubmitting(false);
                return;
            }

            if (url) {
                const link = document.createElement('a');
                link.href = url;
                link.download = `Admission_Form_${formData.full_name || 'Student'}.pdf`;
                link.click();
                toast.success('Admission form downloaded successfully!');
            }
        } catch (error) {
            console.error('Download failed:', error);
            toast.error('Failed to generate admission form PDF');
        } finally {
            setSubmitting(false);
        }
    };

    const resetForm = () => {
        setIsSubmitted(false);
        setIsReviewing(false);
        setSubmittedId(null);
        setAdmissionChoice(null);
        setUploadStep('idle');
        setAadhaarFront(null);
        setAadhaarBack(null);
        setTcFile(null);
        setAdmissionFormFile(null);
        setExtractedData(null);
        setPdfBlobUrl(null);
        setFormData(emptyForm);
        setDobDay('');
        setDobMonth('');
        setDobYear('');
    };

    // ── Loading / Error states ─────────────────────────────────────────────────

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-blue-100">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
                    <p className="text-slate-600 text-sm">Loading school details…</p>
                </div>
            </div>
        );
    }

    if (!schoolDetails) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-rose-50 to-red-100">
                <p className="text-red-600 font-semibold text-lg">School not found.</p>
            </div>
        );
    }

    // ── Success Screen ─────────────────────────────────────────────────────────

    if (isSubmitted) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-50 flex flex-col items-center justify-center px-4 py-12">
                <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-10 flex flex-col items-center text-center border border-slate-100">
                    <div className="w-24 h-24 rounded-full bg-emerald-100 flex items-center justify-center mb-6 ring-4 ring-emerald-200">
                        <CheckCircle className="w-14 h-14 text-emerald-500" />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-800 mb-1">Application Submitted!</h2>
                    <p className="text-slate-500 text-sm mb-6">
                        The admission form for <span className="font-semibold text-slate-700">{schoolDetails.name}</span> has been submitted.
                    </p>
                    {submittedId && (
                        <div className="w-full bg-indigo-50 rounded-2xl p-5 mb-6 border border-indigo-100 space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500">Application No.</span>
                                <span className="font-bold text-indigo-700 text-base">{submittedId.alphanumeric_id}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500">Serial No.</span>
                                <span className="font-semibold text-slate-700">{submittedId.numeric_id}</span>
                            </div>
                        </div>
                    )}
                    <p className="text-xs text-slate-400 mb-6">Please save your Application No. for future reference.</p>
                    <div className="w-full flex flex-col gap-2 relative z-10">
                        {submittedId && (
                            <button
                                onClick={handleDownloadPdf}
                                disabled={submitting}
                                className="w-full flex items-center justify-center gap-2 bg-emerald-600 text-white font-semibold py-3 px-4 rounded-xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200 mb-2 group disabled:opacity-70"
                            >
                                {submitting ? (
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                ) : (
                                    <Download className="w-5 h-5 group-hover:bounce" />
                                )}
                                <span>{submitting ? 'Generating PDF...' : 'Download Admission Form (Bilingual)'}</span>
                            </button>
                        )}
                        <button
                            onClick={resetForm}
                            className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white font-semibold py-2.5 px-7 rounded-xl hover:bg-indigo-700 transition-colors shadow-md"
                        >
                            <ArrowLeft className="w-4 h-4" /> Submit Another
                        </button>
                    </div>
                </div>
                <PoweredBy />
            </div>
        );
    }

    // ── Main Form ──────────────────────────────────────────────────────────────

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-100 via-indigo-50 to-blue-50 flex flex-col items-center py-10 px-4">
            <div className="max-w-2xl w-full" ref={applicationRef}>

                {/* ── School Header ── */}
                <div className="bg-gradient-to-r from-indigo-700 via-indigo-600 to-blue-600 rounded-3xl shadow-xl p-8 flex flex-col items-center mb-1">
                    {schoolDetails.logo_image_name ? (
                        <div className="h-20 w-20 bg-white rounded-full p-1 shadow-lg flex items-center justify-center mb-4 overflow-hidden ring-4 ring-white/30">
                            <img
                                src={`/school-logos/${schoolDetails.logo_image_name}`}
                                //alt={schoolDetails.name}
                                className="h-full w-full object-contain rounded-full"
                            />
                        </div>
                    ) : (
                        <div className="h-20 w-20 bg-white/20 rounded-full flex items-center justify-center mb-4 ring-4 ring-white/30">
                            <span className="text-3xl font-bold text-white uppercase">{schoolDetails.name.substring(0, 2)}</span>
                        </div>
                    )}
                    <h1 className="text-2xl font-bold text-white text-center leading-tight">{schoolDetails.name}</h1>
                    {schoolDetails.contact_number && (
                        <p className="text-blue-200 text-sm mt-1">📞 {schoolDetails.contact_number}</p>
                    )}
                    <div className="mt-4 bg-white/15 backdrop-blur-sm rounded-2xl px-6 py-2 border border-white/20">
                        <p className="text-white font-bold text-sm tracking-widest uppercase">Student Admission Form</p>
                    </div>
                </div>

                {/* ── Admission Choice ── */}
                {!admissionChoice && (
                    <div className="mt-8 space-y-6 animate-in fade-in zoom-in duration-500">
                        <div className="text-center">
                            <h2 className="text-xl font-bold text-slate-800">Select Admission Type</h2>
                            <p className="text-slate-500 text-sm">Please choose the type of admission to proceed</p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <button
                                onClick={() => setAdmissionChoice('new')}
                                className="group relative bg-white p-6 rounded-3xl shadow-lg border-2 border-transparent hover:border-indigo-500 transition-all hover:shadow-2xl flex flex-col items-center gap-4 text-center"
                            >
                                <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center group-hover:scale-110 transition-transform">
                                    <School className="w-8 h-8 text-indigo-600" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-800 text-lg">New Student</h3>
                                    <p className="text-slate-400 text-xs mt-1">Fresh admission using Aadhaar Card</p>
                                </div>
                            </button>

                            <button
                                onClick={() => setAdmissionChoice('transfer')}
                                className="group relative bg-white p-6 rounded-3xl shadow-lg border-2 border-transparent hover:border-indigo-500 transition-all hover:shadow-2xl flex flex-col items-center gap-4 text-center"
                            >
                                <div className="w-16 h-16 rounded-2xl bg-emerald-50 flex items-center justify-center group-hover:scale-110 transition-transform">
                                    <GraduationCap className="w-8 h-8 text-emerald-600" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-800 text-lg">Transfered Student</h3>
                                    <p className="text-slate-400 text-xs mt-1">Transfer using TC & Aadhaar Card</p>
                                </div>
                            </button>

                            <button
                                onClick={() => setAdmissionChoice('old')}
                                className="group relative bg-white p-6 rounded-3xl shadow-lg border-2 border-transparent hover:border-indigo-500 transition-all hover:shadow-2xl flex flex-col items-center gap-4 text-center"
                            >
                                <div className="w-16 h-16 rounded-2xl bg-blue-50 flex items-center justify-center group-hover:scale-110 transition-transform">
                                    <FileText className="w-8 h-8 text-blue-600" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-800 text-lg">Old Student</h3>
                                    <p className="text-slate-400 text-xs mt-1">Admission using Aadhaar & Admission Form</p>
                                </div>
                            </button>
                        </div>
                    </div>
                )}

                {admissionChoice && (
                    <>
                        {/* ── Back Button / Progress Header ── */}
                        <div className="flex justify-between items-center mt-4">
                            <button
                                type="button"
                                onClick={resetForm}
                                className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-indigo-600 bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-100 hover:border-indigo-100 transition-all cursor-pointer animate-in fade-in slide-in-from-left duration-300"
                            >
                                <ArrowLeft className="w-3.5 h-3.5" /> Back to Admission Types
                            </button>
                            <span className="text-[10px] font-bold text-slate-400 bg-slate-200/50 px-2.5 py-1 rounded-full uppercase tracking-wider animate-in fade-in slide-in-from-right duration-300">
                                {admissionChoice === 'new' ? 'New' : admissionChoice === 'transfer' ? 'Transfer' : 'Old'} Student
                            </span>
                        </div>

                        {/* ── Intro banner ── */}
                        <div className="bg-amber-50 border border-amber-200 rounded-2xl px-5 py-3 mt-4 flex items-start gap-3">
                            <AlertCircle className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                            <p className="text-amber-700 text-xs leading-relaxed">
                                I desire to admit my son/daughter as a pupil. I agree to the terms mentioned in the prospectus and will strictly abide by the rules and regulations at all times.
                            </p>
                        </div>

                        {/* ── Card: Document Upload ── */}
                        <Section
                            icon={<FileText className="w-4 h-4" />}
                            title="Step 1 — Upload Documents"
                            subtitle={admissionChoice === 'new'
                                ? "Upload front (and optionally back) of the student's Aadhaar card to auto-fill the form."
                                : admissionChoice === 'old'
                                    ? "Upload Aadhaar Card AND physical Admission Form to auto-fill all details."
                                    : "Upload Aadhaar Card AND Transfer Certificate to auto-fill all details."}
                        >
                            <div className="space-y-4">
                                {admissionChoice === 'old' ? (
                                    <>
                                        {/* Physical Admission Form - Upper Side */}
                                        <div
                                            className={`border-2 border-dashed rounded-2xl p-6 flex flex-col items-center gap-3 transition-all text-center
                                                ${uploadStep === 'done' ? 'border-emerald-300 bg-emerald-50' : 'border-blue-200 bg-blue-50/20 hover:bg-blue-50/50'}`}
                                        >
                                            <input ref={admissionFormInputRef} type="file" accept="image/*" className="hidden" onChange={handleAdmissionFormSelect} />
                                            {admissionFormFile ? (
                                                <>
                                                    <CheckCircle className="w-8 h-8 text-emerald-500" />
                                                    <p className="text-sm font-semibold text-slate-700 truncate w-full px-2">{admissionFormFile.name}</p>
                                                    {uploadStep !== 'done' && (
                                                        <button onClick={(e) => { e.stopPropagation(); removeAdmissionForm(); }} className="text-xs text-rose-500 font-bold hover:underline mt-1">Remove</button>
                                                    )}
                                                </>
                                            ) : (
                                                <div className="w-full space-y-3">
                                                    <div className="flex flex-col items-center gap-1">
                                                        <Upload className="w-8 h-8 text-blue-400" />
                                                        <p className="text-sm font-bold text-slate-700">Physical Admission Form <span className="text-rose-500">*</span></p>
                                                        <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">JPEG / PNG</p>
                                                    </div>
                                                    <div className="flex gap-2 pt-1 max-w-sm mx-auto w-full">
                                                        <button
                                                            type="button"
                                                            onClick={() => admissionFormInputRef.current?.click()}
                                                            className="flex-1 bg-white border border-blue-200 text-blue-600 py-2.5 rounded-xl text-xs font-bold hover:bg-blue-50 transition-all flex items-center justify-center gap-1.5 shadow-sm"
                                                        >
                                                            <Upload size={14} /> Upload
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => startCamera('admission_form')}
                                                            className="flex-1 bg-blue-600 text-white py-2.5 rounded-xl text-xs font-bold hover:bg-blue-700 transition-all shadow-md flex items-center justify-center gap-1.5"
                                                        >
                                                            <Camera size={14} /> Capture
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Aadhaar Area - Below */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div
                                                className={`border-2 border-dashed rounded-2xl p-6 flex flex-col items-center gap-3 transition-all text-center
                                                    ${uploadStep === 'done' ? 'border-emerald-300 bg-emerald-50' : 'border-indigo-200 bg-indigo-50 hover:bg-indigo-100/50'}`}
                                            >
                                                <input ref={frontInputRef} type="file" accept="image/*" className="hidden" onChange={handleFrontSelect} />
                                                {aadhaarFront ? (
                                                    <>
                                                        <CheckCircle className="w-8 h-8 text-emerald-500" />
                                                        <p className="text-sm font-semibold text-slate-700 truncate w-full px-2">{aadhaarFront.name}</p>
                                                        {uploadStep !== 'done' && (
                                                            <button onClick={(e) => { e.stopPropagation(); removeFront(); }} className="text-xs text-rose-500 font-bold hover:underline mt-1">Remove</button>
                                                        )}
                                                    </>
                                                ) : (
                                                    <div className="w-full space-y-3">
                                                        <div className="flex flex-col items-center gap-1">
                                                            <Upload className="w-8 h-8 text-indigo-400" />
                                                            <p className="text-sm font-bold text-slate-700">Aadhaar Front <span className="text-rose-500">*</span></p>
                                                            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">JPEG / PNG</p>
                                                        </div>
                                                        <div className="flex gap-2 pt-1">
                                                            <button
                                                                type="button"
                                                                onClick={() => frontInputRef.current?.click()}
                                                                className="flex-1 bg-white border border-indigo-200 text-indigo-600 py-2.5 rounded-xl text-xs font-bold hover:bg-indigo-50 transition-all flex items-center justify-center gap-1.5 shadow-sm"
                                                            >
                                                                <Upload size={14} /> Upload
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => startCamera('front')}
                                                                className="flex-1 bg-indigo-600 text-white py-2.5 rounded-xl text-xs font-bold hover:bg-indigo-700 transition-all shadow-md flex items-center justify-center gap-1.5"
                                                            >
                                                                <Camera size={14} /> Capture
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            <div
                                                className={`border-2 border-dashed rounded-2xl p-6 flex flex-col items-center gap-3 transition-all text-center
                                                    ${uploadStep === 'done' ? 'border-emerald-300 bg-emerald-50' : 'border-indigo-200 bg-indigo-50 hover:bg-indigo-100/50'}`}
                                            >
                                                <input ref={backInputRef} type="file" accept="image/*" className="hidden" onChange={handleBackSelect} />
                                                {aadhaarBack ? (
                                                    <>
                                                        <CheckCircle className="w-8 h-8 text-emerald-500" />
                                                        <p className="text-sm font-semibold text-slate-700 truncate w-full px-2">{aadhaarBack.name}</p>
                                                        {uploadStep !== 'done' && (
                                                            <button onClick={(e) => { e.stopPropagation(); removeBack(); }} className="text-xs text-rose-500 font-bold hover:underline mt-1">Remove</button>
                                                        )}
                                                    </>
                                                ) : (
                                                    <div className="w-full space-y-3">
                                                        <div className="flex flex-col items-center gap-1">
                                                            <Upload className="w-8 h-8 text-indigo-400" />
                                                            <p className="text-sm font-bold text-slate-700">Aadhaar Back</p>
                                                            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Optional</p>
                                                        </div>
                                                        <div className="flex gap-2 pt-1">
                                                            <button
                                                                type="button"
                                                                onClick={() => backInputRef.current?.click()}
                                                                className="flex-1 bg-white border border-indigo-200 text-indigo-600 py-2.5 rounded-xl text-xs font-bold hover:bg-indigo-50 transition-all flex items-center justify-center gap-1.5 shadow-sm"
                                                            >
                                                                <Upload size={14} /> Upload
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => startCamera('back')}
                                                                className="flex-1 bg-indigo-600 text-white py-2.5 rounded-xl text-xs font-bold hover:bg-indigo-700 transition-all shadow-md flex items-center justify-center gap-1.5"
                                                            >
                                                                <Camera size={14} /> Capture
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div
                                                className={`border-2 border-dashed rounded-2xl p-6 flex flex-col items-center gap-3 transition-all text-center
                                                    ${uploadStep === 'done' ? 'border-emerald-300 bg-emerald-50' : 'border-indigo-200 bg-indigo-50 hover:bg-indigo-100/50'}`}
                                            >
                                                <input ref={frontInputRef} type="file" accept="image/*" className="hidden" onChange={handleFrontSelect} />
                                                {aadhaarFront ? (
                                                    <>
                                                        <CheckCircle className="w-8 h-8 text-emerald-500" />
                                                        <p className="text-sm font-semibold text-slate-700 truncate w-full px-2">{aadhaarFront.name}</p>
                                                        {uploadStep !== 'done' && (
                                                            <button onClick={(e) => { e.stopPropagation(); removeFront(); }} className="text-xs text-rose-500 font-bold hover:underline mt-1">Remove</button>
                                                        )}
                                                    </>
                                                ) : (
                                                    <div className="w-full space-y-3">
                                                        <div className="flex flex-col items-center gap-1">
                                                            <Upload className="w-8 h-8 text-indigo-400" />
                                                            <p className="text-sm font-bold text-slate-700">Aadhaar Front <span className="text-rose-500">*</span></p>
                                                            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">JPEG / PNG</p>
                                                        </div>
                                                        <div className="flex gap-2 pt-1">
                                                            <button
                                                                type="button"
                                                                onClick={() => frontInputRef.current?.click()}
                                                                className="flex-1 bg-white border border-indigo-200 text-indigo-600 py-2.5 rounded-xl text-xs font-bold hover:bg-indigo-50 transition-all flex items-center justify-center gap-1.5 shadow-sm"
                                                            >
                                                                <Upload size={14} /> Upload
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => startCamera('front')}
                                                                className="flex-1 bg-indigo-600 text-white py-2.5 rounded-xl text-xs font-bold hover:bg-indigo-700 transition-all shadow-md flex items-center justify-center gap-1.5"
                                                            >
                                                                <Camera size={14} /> Capture
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            <div
                                                className={`border-2 border-dashed rounded-2xl p-6 flex flex-col items-center gap-3 transition-all text-center
                                                    ${uploadStep === 'done' ? 'border-emerald-300 bg-emerald-50' : 'border-indigo-200 bg-indigo-50 hover:bg-indigo-100/50'}`}
                                            >
                                                <input ref={backInputRef} type="file" accept="image/*" className="hidden" onChange={handleBackSelect} />
                                                {aadhaarBack ? (
                                                    <>
                                                        <CheckCircle className="w-8 h-8 text-emerald-500" />
                                                        <p className="text-sm font-semibold text-slate-700 truncate w-full px-2">{aadhaarBack.name}</p>
                                                        {uploadStep !== 'done' && (
                                                            <button onClick={(e) => { e.stopPropagation(); removeBack(); }} className="text-xs text-rose-500 font-bold hover:underline mt-1">Remove</button>
                                                        )}
                                                    </>
                                                ) : (
                                                    <div className="w-full space-y-3">
                                                        <div className="flex flex-col items-center gap-1">
                                                            <Upload className="w-8 h-8 text-indigo-400" />
                                                            <p className="text-sm font-bold text-slate-700">Aadhaar Back</p>
                                                            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Optional</p>
                                                        </div>
                                                        <div className="flex gap-2 pt-1">
                                                            <button
                                                                type="button"
                                                                onClick={() => backInputRef.current?.click()}
                                                                className="flex-1 bg-white border border-indigo-200 text-indigo-600 py-2.5 rounded-xl text-xs font-bold hover:bg-indigo-50 transition-all flex items-center justify-center gap-1.5 shadow-sm"
                                                            >
                                                                <Upload size={14} /> Upload
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => startCamera('back')}
                                                                className="flex-1 bg-indigo-600 text-white py-2.5 rounded-xl text-xs font-bold hover:bg-indigo-700 transition-all shadow-md flex items-center justify-center gap-1.5"
                                                            >
                                                                <Camera size={14} /> Capture
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {admissionChoice === 'transfer' && (
                                            <div
                                                className={`border-2 border-dashed rounded-2xl p-6 flex flex-col items-center gap-3 transition-all text-center
                                                    ${uploadStep === 'done' ? 'border-emerald-300 bg-emerald-50' : 'border-emerald-200 bg-emerald-50 hover:bg-emerald-100/50'}`}
                                            >
                                                <input ref={tcInputRef} type="file" accept="image/*" className="hidden" onChange={handleTcSelect} />
                                                {tcFile ? (
                                                    <>
                                                        <CheckCircle className="w-8 h-8 text-emerald-500" />
                                                        <p className="text-sm font-semibold text-slate-700 truncate w-full px-2">{tcFile.name}</p>
                                                        {uploadStep !== 'done' && (
                                                            <button onClick={(e) => { e.stopPropagation(); removeTc(); }} className="text-xs text-rose-500 font-bold hover:underline mt-1">Remove</button>
                                                        )}
                                                    </>
                                                ) : (
                                                    <div className="w-full space-y-3">
                                                        <div className="flex flex-col items-center gap-1">
                                                            <Upload className="w-8 h-8 text-emerald-400" />
                                                            <p className="text-sm font-bold text-slate-700">Transfer Certificate (TC) <span className="text-rose-500">*</span></p>
                                                            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">JPEG / PNG</p>
                                                        </div>
                                                        <div className="flex gap-2 pt-1 max-w-sm mx-auto w-full">
                                                            <button
                                                                type="button"
                                                                onClick={() => tcInputRef.current?.click()}
                                                                className="flex-1 bg-white border border-emerald-200 text-emerald-600 py-2.5 rounded-xl text-xs font-bold hover:bg-emerald-50 transition-all flex items-center justify-center gap-1.5 shadow-sm"
                                                            >
                                                                <Upload size={14} /> Upload
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => startCamera('tc')}
                                                                className="flex-1 bg-emerald-600 text-white py-2.5 rounded-xl text-xs font-bold hover:bg-emerald-700 transition-all shadow-md flex items-center justify-center gap-1.5"
                                                            >
                                                                <Camera size={14} /> Capture
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </>
                                )}

                                {aadhaarError && (
                                    <p className="text-rose-500 text-xs mt-3 flex items-center gap-1">
                                        <AlertCircle className="w-3.5 h-3.5" /> {aadhaarError}
                                    </p>
                                )}

                                {((admissionChoice === 'old' && (aadhaarFront || admissionFormFile)) ||
                                    (admissionChoice !== 'old' && (aadhaarFront || tcFile))) && uploadStep !== 'done' && (
                                        <button
                                            type="button"
                                            onClick={handleExtract}
                                            disabled={uploadStep === 'uploading'}
                                            className="mt-4 w-full bg-indigo-600 text-white py-2.5 rounded-xl font-semibold text-sm hover:bg-indigo-700 transition-colors disabled:opacity-60 flex items-center justify-center gap-2 shadow-md"
                                        >
                                            {uploadStep === 'uploading' && <Loader2 className="w-4 h-4 animate-spin" />}
                                            {uploadStep === 'uploading' ? 'Extracting Data…' : 'Extract Data from Documents'}
                                        </button>
                                    )}

                                {uploadStep === 'done' && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setUploadStep('idle');
                                            setAadhaarFront(null);
                                            setAadhaarBack(null);
                                            setTcFile(null);
                                            setAdmissionFormFile(null);
                                            setExtractedData(null);
                                            if (frontInputRef.current) frontInputRef.current.value = '';
                                            if (backInputRef.current) backInputRef.current.value = '';
                                            if (tcInputRef.current) tcInputRef.current.value = '';
                                            if (admissionFormInputRef.current) admissionFormInputRef.current.value = '';
                                        }}
                                        className="mt-3 text-xs text-slate-400 hover:text-slate-600 underline transition-colors"
                                    >
                                        Re-upload Documents
                                    </button>
                                )}
                            </div>
                        </Section>

                        {/* ── Main Form (shown after upload step is done) ── */}
                        {uploadStep === 'done' && (
                            <form onSubmit={handleSubmit} className="space-y-4 mt-4 relative">
                                {isReviewing && (
                                    <div className="sticky top-4 z-50 bg-indigo-600 text-white px-6 py-4 rounded-2xl shadow-2xl border border-white/20 flex items-center justify-between mb-6 animate-in slide-in-from-top duration-500">
                                        <div className="flex items-center gap-3">
                                            <div className="bg-white/20 p-2 rounded-xl">
                                                <AlertCircle className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <p className="font-bold text-sm">Review Your Information</p>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setIsReviewing(false)}
                                            className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold py-2 px-4 rounded-xl transition-all border border-white/10"
                                        >
                                            Edit
                                        </button>
                                    </div>
                                )}

                                {/* Section: Personal Details */}
                                <Section icon={<User className="w-4 h-4" />} title="Personal Details">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <FormField label="Full Name (English)" required>
                                            <input required type="text" name="full_name" value={formData.full_name} onChange={handleChange} readOnly={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="As on Aadhaar card" />
                                        </FormField>
                                        <FormField label="Full Name (Marathi) पूर्ण नाव" required>
                                            <input required type="text" name="full_name_marathi" value={formData.lingual_details?.full_name_marathi || ''} onChange={handleLingualChange} readOnly={isReviewing} className={`${inputCls} font-marathi ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="पूर्ण नाव" />
                                        </FormField>

                                        <FormField label="Aadhaar Number" required half>
                                            <input required type="text" name="aadhaar_number" value={formData.aadhaar_number} onChange={handleChange} maxLength={12} readOnly={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="12-digit number" />
                                        </FormField>

                                        <FormField label="Date of Birth" required half>
                                            <div className="flex gap-2">
                                                {(['Day', 'Month', 'Year'] as const).map((part) => {
                                                    const isDay = part === 'Day';
                                                    const isMonth = part === 'Month';
                                                    const isYear = part === 'Year';
                                                    return (
                                                        <div key={part} className="relative flex-1">
                                                            <select
                                                                required
                                                                value={isDay ? dobDay : isMonth ? dobMonth : dobYear}
                                                                onChange={(e) => {
                                                                    if (isDay) setDobDay(e.target.value);
                                                                    else if (isMonth) setDobMonth(e.target.value);
                                                                    else setDobYear(e.target.value);
                                                                }}
                                                                disabled={isReviewing}
                                                                className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`}
                                                            >
                                                                <option value="">{part}</option>
                                                                {isDay && Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                                                                    <option key={d} value={d.toString().padStart(2, '0')}>{d}</option>
                                                                ))}
                                                                {isMonth && Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                                                                    <option key={m} value={m.toString().padStart(2, '0')}>
                                                                        {new Date(0, m - 1).toLocaleString('default', { month: 'short' })}
                                                                    </option>
                                                                ))}
                                                                {isYear && Array.from({ length: 30 }, (_, i) => new Date().getFullYear() - i).map((y) => (
                                                                    <option key={y} value={y}>{y}</option>
                                                                ))}
                                                            </select>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </FormField>

                                        {(admissionChoice === 'old' || admissionChoice === 'transfer') && (
                                            <FormField label="Date of Birth in Words (Marathi) जन्मदिनांक अक्षरी" half>
                                                <input type="text" name="dob_words_marathi" value={formData.lingual_details?.dob_words_marathi || ''} onChange={handleLingualChange} readOnly={isReviewing} className={`${inputCls} font-marathi ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="उदा. एक जानेवारी दोन हजार सोळा" />
                                            </FormField>
                                        )}

                                        <FormField label="Gender" required half>
                                            <div className="relative">
                                                <select required name="gender" value={formData.gender} onChange={handleChange} disabled={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`}>
                                                    <option value="">Select</option>
                                                    <option>Male</option>
                                                    <option>Female</option>
                                                    <option>Other</option>
                                                </select>
                                            </div>
                                        </FormField>

                                        <FormField label="Blood Group" half>
                                            <div className="relative">
                                                <select name="blood_group" value={formData.blood_group} onChange={handleChange} disabled={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`}>
                                                    <option value="">Select</option>
                                                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => <option key={bg} value={bg}>{bg}</option>)}
                                                </select>
                                            </div>
                                        </FormField>

                                        <FormField label="Birth Place (English)" half>
                                            <input type="text" name="birth_place" value={formData.birth_place || ''} onChange={handleChange} readOnly={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="City / Town" />
                                        </FormField>
                                        <FormField label="Birth Place (Marathi)" half>
                                            <input type="text" name="birth_place_marathi" value={formData.lingual_details?.birth_place_marathi || ''} onChange={handleLingualChange} readOnly={isReviewing} className={`${inputCls} font-marathi ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="जन्मस्थळ" />
                                        </FormField>

                                        <FormField label="Birth Place Taluka (English)" half>
                                            <input type="text" name="birth_place_taluka" value={formData.birth_place_taluka || ''} onChange={handleChange} readOnly={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="Taluka" />
                                        </FormField>
                                        <FormField label="Birth Place Taluka (Marathi)" half>
                                            <input type="text" name="birth_place_taluka_marathi" value={formData.lingual_details?.birth_place_taluka_marathi || ''} onChange={handleLingualChange} readOnly={isReviewing} className={`${inputCls} font-marathi ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="तालुका" />
                                        </FormField>

                                        <FormField label="Birth Place District (English)" half>
                                            <input type="text" name="birth_place_district" value={formData.birth_place_district || ''} onChange={handleChange} readOnly={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="District" />
                                        </FormField>
                                        <FormField label="Birth Place District (Marathi)" half>
                                            <input type="text" name="birth_place_district_marathi" value={formData.lingual_details?.birth_place_district_marathi || ''} onChange={handleLingualChange} readOnly={isReviewing} className={`${inputCls} font-marathi ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="जिल्हा" />
                                        </FormField>


                                        <FormField label="Mother Tongue (English)" half>
                                            <input type="text" name="mother_tongue" value={formData.mother_tongue || ''} onChange={handleChange} readOnly={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="e.g. Marathi" />
                                        </FormField>
                                        <FormField label="Mother Tongue (Marathi)" half>
                                            <input type="text" name="mother_tongue_marathi" value={formData.lingual_details?.mother_tongue_marathi || ''} onChange={handleLingualChange} readOnly={isReviewing} className={`${inputCls} font-marathi ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="मातृभाषा" />
                                        </FormField>
                                    </div>
                                </Section>

                                {/* Section: Family Details */}
                                <Section icon={<User className="w-4 h-4" />} title="Family Details">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <FormField label="Mother's Name (English)" required half>
                                            <input required type="text" name="mothers_name" value={formData.mothers_name} onChange={handleChange} readOnly={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="Mother's name" />
                                        </FormField>
                                        <FormField label="Mother's Name (Marathi)" required half>
                                            <input required type="text" name="mothers_name_marathi" value={formData.lingual_details?.mothers_name_marathi || ''} onChange={handleLingualChange} readOnly={isReviewing} className={`${inputCls} font-marathi ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="आईचे नाव" />
                                        </FormField>

                                        <FormField label="Father's Name (English)" required half>
                                            <input required type="text" name="fathers_name" value={formData.fathers_name || ''} onChange={handleChange} readOnly={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="Father's name" />
                                        </FormField>
                                        <FormField label="Father's Name (Marathi)" required half>
                                            <input required type="text" name="fathers_name_marathi" value={formData.lingual_details?.fathers_name_marathi || ''} onChange={handleLingualChange} readOnly={isReviewing} className={`${inputCls} font-marathi ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="वडिलांचे नाव" />
                                        </FormField>

                                        <FormField label="Mobile (Self / Parent)" required={admissionChoice === 'new'} half>
                                            <input required={admissionChoice === 'new'} type="tel" name="mobile_number_self" value={formData.mobile_number_self} onChange={handleChange} maxLength={10} readOnly={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="10-digit mobile" />
                                        </FormField>

                                        <FormField label="Guardian's Mobile" half>
                                            <input type="tel" name="mobile_number_guardian" value={formData.mobile_number_guardian} onChange={handleChange} maxLength={10} readOnly={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="Guardian's mobile (optional)" />
                                        </FormField>

                                        <FormField label="Guardian's Relation with Student (English)" half>
                                            <input type="text" name="guardian_relation_with_student" value={formData.guardian_relation_with_student || ''} onChange={handleChange} readOnly={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="e.g. Uncle" />
                                        </FormField>
                                        <FormField label="Guardian's Relation with Student (Marathi)" half>
                                            <input type="text" name="guardian_relation_with_student_marathi" value={formData.lingual_details?.guardian_relation_with_student_marathi || ''} onChange={handleLingualChange} readOnly={isReviewing} className={`${inputCls} font-marathi ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="उदा. काका" />
                                        </FormField>

                                        {admissionChoice === 'old' && (
                                            <>
                                                <FormField label="Parent's Occupation (English)" half>
                                                    <input type="text" name="parent_occupation" value={formData.parent_occupation || ''} onChange={handleChange} readOnly={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="Parent's occupation" />
                                                </FormField>
                                                <FormField label="Parent's Occupation (Marathi)" half>
                                                    <input type="text" name="parent_occupation_marathi" value={formData.lingual_details?.parent_occupation_marathi || ''} onChange={handleLingualChange} readOnly={isReviewing} className={`${inputCls} font-marathi ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="पालकांचा व्यवसाय" />
                                                </FormField>
                                            </>
                                        )}
                                    </div>
                                </Section>

                                {/* Section: Address Details */}
                                <Section icon={<FileText className="w-4 h-4" />} title="Address Details">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <FormField label="Permanent Address (English)" required>
                                            <textarea required name="permanent_address" value={formData.permanent_address} onChange={handleChange} rows={3} readOnly={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="As on Aadhaar card" />
                                        </FormField>
                                        <FormField label="Permanent Address (Marathi) कायमचा पत्ता" required>
                                            <textarea required name="permanent_address_marathi" value={formData.lingual_details?.permanent_address_marathi || ''} onChange={handleLingualChange} rows={3} readOnly={isReviewing} className={`${inputCls} font-marathi ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="कायमचा पत्ता" />
                                        </FormField>

                                        <FormField label="Local / Correspondence Address (English)" required={admissionChoice !== 'old'}>
                                            <div className="flex items-center gap-2 mb-2">
                                                <input
                                                    type="checkbox"
                                                    id="sameAddress"
                                                    checked={sameAddress}
                                                    onChange={(e) => {
                                                        setSameAddress(e.target.checked);
                                                        if (!e.target.checked) {
                                                            setFormData(p => ({ ...p, local_address: '', lingual_details: { ...(p.lingual_details || {}), local_address_marathi: '' } }));
                                                        } else {
                                                            setFormData(p => ({ ...p, local_address: p.permanent_address, lingual_details: { ...(p.lingual_details || {}), local_address_marathi: p.lingual_details?.permanent_address_marathi || '' } }));
                                                        }
                                                    }}
                                                    disabled={isReviewing}
                                                    className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 disabled:opacity-50"
                                                />
                                                <label htmlFor="sameAddress" className="text-xs font-semibold text-slate-600 cursor-pointer">
                                                    Same as Permanent Address
                                                </label>
                                            </div>
                                            <textarea
                                                required={admissionChoice !== 'old'}
                                                name="local_address"
                                                value={formData.local_address}
                                                onChange={handleChange}
                                                readOnly={sameAddress || isReviewing}
                                                rows={3}
                                                className={`${inputCls} ${sameAddress || isReviewing ? 'bg-slate-100 border-indigo-100 cursor-not-allowed' : ''}`}
                                                placeholder={sameAddress ? "Copied from permanent address" : "Local address"}
                                            />
                                        </FormField>
                                        <FormField label="Local / Correspondence Address (Marathi)" required={admissionChoice !== 'old'}>
                                            <div className="mb-2 h-4"></div> {/* Spacer for alignment */}
                                            <textarea
                                                required={admissionChoice !== 'old'}
                                                name="local_address_marathi"
                                                value={formData.lingual_details?.local_address_marathi || ''}
                                                onChange={handleLingualChange}
                                                readOnly={sameAddress || isReviewing}
                                                rows={3}
                                                className={`${inputCls} font-marathi ${sameAddress || isReviewing ? 'bg-slate-100 border-indigo-100 cursor-not-allowed' : ''}`}
                                                placeholder="स्थानिक पत्ता"
                                            />
                                        </FormField>

                                        <FormField label="Pin Code" required half>
                                            <input required type="text" name="pincode" value={formData.pincode} onChange={handleChange} maxLength={6} readOnly={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="6-digit PIN" />
                                        </FormField>

                                        <FormField label="State" required half>
                                            <input required type="text" name="state" value={formData.state || ''} onChange={handleChange} readOnly={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="e.g. Maharashtra" />
                                        </FormField>

                                        <FormField label="Nationality" required half>
                                            <input required type="text" name="nationality" value={formData.nationality || ''} onChange={handleChange} readOnly={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="e.g. Indian" />
                                        </FormField>
                                    </div>
                                </Section>

                                {/* Section: Caste Details */}
                                <Section icon={<FileText className="w-4 h-4" />} title="Caste Details">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <FormField label="Religion (English)" half>
                                            <div className="relative">
                                                <select name="religion" value={formData.religion} onChange={handleChange} disabled={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`}>
                                                    <option value="">Select</option>
                                                    {RELIGIONS.map((r) => <option key={r}>{r}</option>)}
                                                </select>
                                            </div>
                                        </FormField>
                                        <FormField label="Religion (Marathi)" half>
                                            <input type="text" name="religion_marathi" value={formData.lingual_details?.religion_marathi || ''} onChange={handleLingualChange} readOnly={isReviewing} className={`${inputCls} font-marathi ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="धर्म" />
                                        </FormField>

                                        <FormField label="Caste (English)" half>
                                            <input type="text" name="caste" value={formData.caste || ''} onChange={handleChange} readOnly={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="e.g. Maratha…" />
                                        </FormField>
                                        <FormField label="Caste (Marathi)" half>
                                            <input type="text" name="caste_marathi" value={formData.lingual_details?.caste_marathi || ''} onChange={handleLingualChange} readOnly={isReviewing} className={`${inputCls} font-marathi ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="जात" />
                                        </FormField>

                                        <FormField label="Category" half>
                                            <div className="relative">
                                                <select name="category" value={formData.category} onChange={handleChange} disabled={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`}>
                                                    <option value="">Select category</option>
                                                    {CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                                                </select>
                                            </div>
                                        </FormField>
                                    </div>
                                </Section>

                                {/* Section: School Details */}
                                <Section icon={<GraduationCap className="w-4 h-4" />} title="School Details">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <FormField label="Previous School Name (English)" half>
                                            <input type="text" name="last_attended_school" value={formData.last_attended_school || ''} onChange={handleChange} readOnly={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="Previous school name" />
                                        </FormField>
                                        <FormField label="Previous School Name (Marathi)" half>
                                            <input type="text" name="last_attended_school_marathi" value={formData.lingual_details?.last_attended_school_marathi || ''} onChange={handleLingualChange} readOnly={isReviewing} className={`${inputCls} font-marathi ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="मागील शाळेचे नाव" />
                                        </FormField>

                                        <FormField label="Previous School Grade" half>
                                            <div className="relative">
                                                <select name="last_school_grade" value={formData.last_school_grade} onChange={handleChange} disabled={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`}>
                                                    <option value="">Select grade</option>
                                                    {GRADES.map((g) => <option key={g}>{g}</option>)}
                                                </select>
                                            </div>
                                        </FormField>

                                        <FormField label="Grade in which Admission Desired" required half>
                                            <div className="relative">
                                                <select required={admissionChoice !== 'old'} name="grade_admission_desired" value={formData.grade_admission_desired} onChange={handleChange} disabled={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`}>
                                                    <option value="">Select grade</option>
                                                    {GRADES.map((g) => <option key={g}>{g}</option>)}
                                                </select>
                                            </div>
                                        </FormField>

                                        {admissionChoice === 'transfer' && (
                                            <FormField label="PEN Number" half>
                                                <input type="text" name="pen_number" value={formData.pen_number} onChange={handleChange} readOnly={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="Personal Education Number" />
                                            </FormField>
                                        )}

                                        {admissionChoice === 'old' && (
                                            <>
                                                <FormField label="Pen Number" half>
                                                    <input type="text" name="pen_number" value={formData.pen_number || ''} onChange={handleChange} readOnly={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="Pen Number" />
                                                </FormField>
                                                <FormField label="Student Admission Number" half>
                                                    <input type="text" name="student_id" value={formData.student_id || ''} onChange={handleChange} readOnly={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="Student Admission Number" />
                                                </FormField>
                                            </>
                                        )}
                                    </div>
                                </Section>

                                {/* Section: Additional Details */}
                                <Section icon={<FileText className="w-4 h-4" />} title="Additional Details">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <FormField label="Email ID" half>
                                            <input type="email" name="email_id" value={formData.email_id} onChange={handleChange} readOnly={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="Email Address" />
                                        </FormField>

                                        <FormField label="Disability (if any)" half>
                                            <div className="relative">
                                                <select name="disability" value={formData.disability} onChange={handleChange} disabled={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`}>
                                                    <option value="">Select</option>
                                                    <option value="No">No</option>
                                                    <option value="Yes">Yes</option>
                                                </select>
                                            </div>
                                            {formData.disability === 'Yes' && (
                                                <input type="text" name="disability_type" value={formData.disability_type} onChange={handleChange} readOnly={isReviewing} className={`${inputCls} mt-2 ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="Please specify disability type" />
                                            )}
                                        </FormField>
                                    </div>
                                </Section>



                                {/* Section: Declaration */}
                                <Section icon={<CheckCircle className="w-4 h-4" />} title="Declaration" subtitle="">
                                    <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 text-xs text-slate-600 leading-relaxed space-y-2">
                                        <p>
                                            I hereby declare that the above information is true and correct to the best of my knowledge. I accept and will strictly abide by the rules and regulations at all times. I am willing to accept the changes that may be brought above from time to time.
                                        </p>
                                        <p>I will not hold the school management responsible for any unforeseen accident of my child.</p>
                                    </div>
                                    <label className="flex items-start gap-3 mt-4 cursor-pointer group">
                                        <input
                                            type="checkbox"
                                            name="declaration_accepted"
                                            checked={formData.declaration_accepted}
                                            onChange={handleChange}
                                            disabled={isReviewing}
                                            className="mt-0.5 w-5 h-5 rounded-lg border-2 border-slate-300 accent-indigo-600 cursor-pointer flex-shrink-0 disabled:opacity-50"
                                        />
                                        <span className="text-sm text-slate-700 group-hover:text-indigo-700 transition-colors font-medium leading-snug">
                                            I have read and agree to the declaration above. I confirm all details are correct.
                                        </span>
                                    </label>
                                </Section>

                                {/* Submit */}
                                <div className="pb-4 space-y-3">
                                    {isReviewing && (
                                        <button
                                            type="button"
                                            onClick={() => setIsReviewing(false)}
                                            className="w-full bg-slate-200 text-slate-700 font-bold py-3.5 rounded-2xl hover:bg-slate-300 transition-all flex items-center justify-center gap-2 text-sm"
                                        >
                                            <ArrowLeft className="w-4 h-4" /> Back to Edit Details
                                        </button>
                                    )}
                                    <button
                                        type="submit"
                                        disabled={submitting || !formData.declaration_accepted}
                                        className={`w-full text-white font-bold py-4 rounded-2xl transition-all shadow-xl disabled:opacity-50 flex items-center justify-center gap-2 text-base 
                                    ${isReviewing ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700' : 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700'}`}
                                    >
                                        {submitting && <Loader2 className="w-5 h-5 animate-spin" />}
                                        {submitting ? 'Submitting Application…' : isReviewing ? 'Confirm & Final Submit' : 'Confirm Admission Details'}
                                    </button>
                                    {!formData.declaration_accepted && (
                                        <p className="text-center text-xs text-slate-400 mt-2">Please accept the declaration to enable submission.</p>
                                    )}
                                    <button
                                        type="button"
                                        onClick={resetForm}
                                        className="w-full text-slate-400 text-xs font-medium py-2 hover:text-indigo-600 hover:underline transition-colors flex items-center justify-center gap-1 cursor-pointer"
                                    >
                                        <ArrowLeft className="w-3 h-3" /> Choose Different Admission Type
                                    </button>
                                    {isReviewing && (
                                        <p className="text-center text-[10px] text-indigo-500 font-bold uppercase tracking-widest animate-pulse">Review Mode Active</p>
                                    )}
                                </div>
                            </form>
                        )}
                    </>
                )}
            </div>

            {/* Camera Overlay */}
            {isCameraActive && (
                <div className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center">
                    <div className="relative w-full h-full flex flex-col">
                        {/* Header */}
                        <div className="absolute top-0 inset-x-0 p-6 flex items-center justify-between z-10 bg-gradient-to-b from-black/60 to-transparent">
                            <div className="flex flex-col">
                                <h4 className="text-white font-bold text-lg uppercase tracking-tight">
                                    {activeCaptureType === 'front' ? 'Aadhaar Front' : activeCaptureType === 'back' ? 'Aadhaar Back' : activeCaptureType === 'tc' ? 'Transfer Certificate' : 'Admission Form'}
                                </h4>
                                <p className="text-white/70 text-xs font-medium">Capturing document</p>
                            </div>
                            <button
                                onClick={stopCamera}
                                className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/30 transition-all"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        {/* Video Feed */}
                        <div className="flex-1 relative bg-black overflow-hidden">
                            <video
                                ref={videoRef}
                                autoPlay
                                playsInline
                                muted
                                className="absolute inset-0 w-full h-full object-cover"
                            />
                        </div>

                        {/* Footer / Capture Button */}
                        <div className="absolute bottom-0 inset-x-0 p-10 flex items-center justify-center bg-gradient-to-t from-black/60 to-transparent">
                            <button
                                onClick={capturePhoto}
                                className="w-20 h-20 rounded-full bg-white p-1 flex items-center justify-center shadow-2xl active:scale-95 transition-transform"
                            >
                                <div className="w-full h-full rounded-full border-4 border-indigo-600 flex items-center justify-center">
                                    <div className="w-14 h-14 rounded-full bg-indigo-600" />
                                </div>
                            </button>
                        </div>
                    </div>
                    <canvas ref={canvasRef} className="hidden" />
                </div>
            )}

            <PoweredBy />

            <style dangerouslySetInnerHTML={{
                __html: `
                    * { box-sizing: border-box; }
                `
            }} />
        </div>
    );
};

// ─── Helper Components ────────────────────────────────────────────────────────

function Section({
    icon,
    title,
    subtitle,
    children,
}: {
    icon?: React.ReactNode;
    title: string;
    subtitle?: string;
    children: React.ReactNode;
}) {
    return (
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 mt-4">
            <div className="flex items-center gap-2 mb-1">
                {icon && (
                    <div className="w-7 h-7 rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-600">
                        {icon}
                    </div>
                )}
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">{title}</h3>
            </div>
            {subtitle && <p className="text-xs text-slate-400 mb-4 ml-9">{subtitle}</p>}
            {!subtitle && <div className="mb-4" />}
            {children}
        </div>
    );
}

export function PoweredBy() {
    return (
        <div className="mt-10 mb-4 text-center flex flex-col items-center">
            <span className="text-[10px] text-slate-400 font-bold tracking-widest uppercase mb-0.5">Powered by</span>
            <span className="text-sm text-slate-700 font-extrabold tracking-wide">EXPLETIFY</span>
        </div>
    );
}
