import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
    schoolFormService,
    SchoolDetails,
    AdmissionPayload,
    AadhaarExtractedData,
    TransferCertificateExtractedData,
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
} from 'lucide-react';



const GRADES = [
    'Nursery', 'LKG', 'UKG',
    '1st Standard', '2nd Standard', '3rd Standard', '4th Standard', '5th Standard',
    '6th Standard', '7th Standard', '8th Standard', '9th Standard', '10th Standard',
];

const CATEGORIES = ['General', 'SC', 'ST', 'OBC', 'OBC-NCL', 'EWS', 'Other'];

const RELIGIONS = [
    'Hindu', 'ISLAM', 'Muslim', 'Christian', 'Sikh', 'Buddhist', 'Jain', 'Parsi', 'Other',
];

const emptyForm: AdmissionPayload = {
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

export const StudentAdmissionPage: React.FC = () => {
    const { schoolId } = useParams<{ schoolId: string }>();
    const [schoolDetails, setSchoolDetails] = useState<SchoolDetails | null>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isReviewing, setIsReviewing] = useState(false);
    const [submittedId, setSubmittedId] = useState<{ numeric_id: number; alphanumeric_id: string } | null>(null);

    // Admission choice state
    const [admissionChoice, setAdmissionChoice] = useState<'new' | 'transfer' | null>(null);

    // Aadhaar upload state
    const [uploadStep, setUploadStep] = useState<UploadStep>('idle');
    const [aadhaarFront, setAadhaarFront] = useState<File | null>(null);
    const [aadhaarBack, setAadhaarBack] = useState<File | null>(null);
    const [tcFile, setTcFile] = useState<File | null>(null);
    const [extractedData, setExtractedData] = useState<AadhaarExtractedData | null>(null);
    const [aadhaarError, setAadhaarError] = useState('');
    const frontInputRef = useRef<HTMLInputElement>(null);
    const backInputRef = useRef<HTMLInputElement>(null);
    const tcInputRef = useRef<HTMLInputElement>(null);
    const applicationRef = useRef<HTMLDivElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    // Camera states
    const [isCameraActive, setIsCameraActive] = useState(false);
    const [activeCaptureType, setActiveCaptureType] = useState<'front' | 'back' | 'tc' | null>(null);
    const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);

    const [pdfBlobUrl, setPdfBlobUrl] = useState<string | null>(null);

    const [formData, setFormData] = useState<AdmissionPayload>(emptyForm);
    const [dobDay, setDobDay] = useState('');
    const [dobMonth, setDobMonth] = useState('');
    const [dobYear, setDobYear] = useState('');
    const [sameAddress, setSameAddress] = useState(false);

    // ── Effects ───────────────────────────────────────────────────────────────

    useEffect(() => {
        console.log(schoolId);
        if (!schoolId) return;
        schoolFormService
            .getSchoolDetails(schoolId)
            .then(setSchoolDetails)
            .catch(() => toast.error('Failed to load school details'))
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

    // ── Handlers ──────────────────────────────────────────────────────────────

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
    ) => {
        const { name, value, type } = e.target;
        const checked = (e.target as HTMLInputElement).checked;
        setFormData((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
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

    // ── Camera Handlers ───────────────────────────────────────────────────────

    // Attach stream to video element when it becomes available
    useEffect(() => {
        if (isCameraActive && videoRef.current && cameraStream) {
            videoRef.current.srcObject = cameraStream;
        }
    }, [isCameraActive, cameraStream]);

    const startCamera = async (type: 'front' | 'back' | 'tc') => {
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
        if (!videoRef.current || !canvasRef.current) return;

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

            setAadhaarError('');
            stopCamera();
            toast.success('Photo captured!');
        }
    };

    const handleExtract = async () => {
        if (admissionChoice === 'new' && !aadhaarFront) {
            setAadhaarError('Please upload at least the front side of the Aadhaar card.');
            return;
        }

        if (admissionChoice === 'transfer' && !tcFile) {
            setAadhaarError('Please upload the Transfer Certificate.');
            return;
        }

        setUploadStep('uploading');
        setAadhaarError('');

        try {
            // 1. Process Aadhaar
            const adhaarFiles = [aadhaarFront, aadhaarBack].filter(Boolean) as File[];
            const adhaarData = await schoolFormService.extractAadhaarData(adhaarFiles);
            setExtractedData(adhaarData);

            let mergedData: Partial<AdmissionPayload> = {
                full_name: adhaarData.full_name,
                gender: adhaarData.gender?.toLowerCase().startsWith('f') ? 'Female' : adhaarData.gender?.toLowerCase().startsWith('m') ? 'Male' : '',
                aadhaar_number: adhaarData.aadhaar_number,
                dob: adhaarData.dob,
                permanent_address: adhaarData.permanent_address,
                pincode: adhaarData.pincode,
                fathers_name: adhaarData.fathersname,
                admission_type: admissionChoice === 'new' ? 'New Admission' : 'Transfered Student',
            };

            // 2. Process TC if applicable
            if (admissionChoice === 'transfer' && tcFile) {
                const tcData = await schoolFormService.extractTransferCertificateData([tcFile]);
                mergedData = {
                    ...mergedData,
                    full_name: tcData.fullname || mergedData.full_name,
                    religion: tcData.religion || mergedData.religion,
                    caste: tcData.caste || mergedData.caste,
                    fathers_name: tcData.fathersname || mergedData.fathers_name,
                    mothers_name: tcData.mothersname,
                    birth_place: tcData.placeofbirth,
                    aadhaar_number: mergedData.aadhaar_number,
                    //last_school_grade: tcData.previous_school_grade,
                    //last_attended_school: tcData.previous_school_name,
                    pen_number: tcData.pennumber,
                    dob: tcData.dateofbirth || mergedData.dob,
                };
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
            // Generate PDF beforehand via service abstraction
            if (schoolDetails) {
                const blobUrl = await schoolFormService.generateAdmissionPdf(schoolDetails, formData);
                //if (blobUrl) setPdfBlobUrl(blobUrl);
                if (blobUrl) {
                    setPdfBlobUrl(blobUrl);
                    // Auto-trigger download
                    const link = document.createElement('a');
                    link.href = blobUrl;
                    link.download = `${schoolDetails.name}_Admission_${formData.full_name}.pdf`;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                }
            }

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

    const resetForm = () => {
        setIsSubmitted(false);
        setIsReviewing(false);
        setSubmittedId(null);
        setAdmissionChoice(null);
        setUploadStep('idle');
        setAadhaarFront(null);
        setAadhaarBack(null);
        setTcFile(null);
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
                        {/* {pdfBlobUrl && (
                            <a
                                href={pdfBlobUrl}
                                download={`${schoolDetails.name}_Admission_${formData.full_name}.pdf`}
                                className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white font-semibold py-2.5 px-4 rounded-xl hover:bg-blue-700 transition-colors shadow-md mb-2"
                            >
                                <Download className="w-4 h-4" /> Download Admission Form PDF
                            </a>
                        )} */}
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
                                alt={schoolDetails.name}
                                className="h-full w-full object-contain rounded-full"
                                onError={(e) => { e.currentTarget.src = 'https://via.placeholder.com/80?text=Logo'; }}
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
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <button
                                onClick={() => setAdmissionChoice('new')}
                                className="group relative bg-white p-8 rounded-3xl shadow-lg border-2 border-transparent hover:border-indigo-500 transition-all hover:shadow-2xl flex flex-col items-center gap-4"
                            >
                                <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center group-hover:scale-110 transition-transform">
                                    <School className="w-8 h-8 text-indigo-600" />
                                </div>
                                <div className="text-center">
                                    <h3 className="font-bold text-slate-800 text-lg">New Student</h3>
                                    <p className="text-slate-400 text-xs mt-1">Fresh admission using Aadhaar Card</p>
                                </div>
                            </button>

                            <button
                                onClick={() => setAdmissionChoice('transfer')}
                                className="group relative bg-white p-8 rounded-3xl shadow-lg border-2 border-transparent hover:border-indigo-500 transition-all hover:shadow-2xl flex flex-col items-center gap-4"
                            >
                                <div className="w-16 h-16 rounded-2xl bg-emerald-50 flex items-center justify-center group-hover:scale-110 transition-transform">
                                    <GraduationCap className="w-8 h-8 text-emerald-600" />
                                </div>
                                <div className="text-center">
                                    <h3 className="font-bold text-slate-800 text-lg">Transfered Student</h3>
                                    <p className="text-slate-400 text-xs mt-1">Transfer using TC & Aadhaar Card</p>
                                </div>
                            </button>
                        </div>
                    </div>
                )}

                {admissionChoice && (
                    <>
                        <button
                            type="button"
                            onClick={resetForm}
                            className="mt-4 flex items-center gap-2 text-slate-600 hover:text-indigo-600 transition-colors text-sm font-semibold bg-white px-4 py-2.5 rounded-xl shadow-sm border border-slate-200 w-fit"
                        >
                            <ArrowLeft className="w-4 h-4" /> Back to Admission Selection
                        </button>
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
                                : "Upload Aadhaar Card AND Transfer Certificate to auto-fill all details."}
                        >
                            <div className="space-y-4">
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
                                                    <p className="text-sm font-bold text-slate-700">Aadhaar Front </p>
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
                                                    <p className="text-sm font-bold text-slate-700">Transfer Certificate (TC)</p>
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

                                {aadhaarError && (
                                    <p className="text-rose-500 text-xs mt-3 flex items-center gap-1">
                                        <AlertCircle className="w-3.5 h-3.5" /> {aadhaarError}
                                    </p>
                                )}

                                { uploadStep !== 'done' && (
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
                                        onClick={() => { setUploadStep('idle'); setAadhaarFront(null); setAadhaarBack(null); setTcFile(null); setExtractedData(null); if (frontInputRef.current) frontInputRef.current.value = ''; if (backInputRef.current) backInputRef.current.value = ''; if (tcInputRef.current) tcInputRef.current.value = ''; }}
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

                                {/* Section: Pupil Info (pre-filled) */}
                                <Section icon={<User className="w-4 h-4" />} title="Step 2 — Pupil's Details" subtitle="Verified from Aadhaar — you may correct if needed.">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <FormField label="Full Name" required>
                                            <input required type="text" name="full_name" value={formData.full_name} onChange={handleChange} readOnly={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="As on Aadhaar card" />
                                        </FormField>

                                        <FormField label="Aadhaar Number" required half>
                                            <input required type="text" name="aadhaar_number" value={formData.aadhaar_number} onChange={handleChange} maxLength={12} readOnly={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="12-digit number" />
                                        </FormField>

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

                                        <FormField label="Date of Birth" required>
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

                                        <FormField label="Permanent Address (from Aadhaar)" required>
                                            <textarea required name="permanent_address" value={formData.permanent_address} onChange={handleChange} rows={3} readOnly={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="As on Aadhaar card" />
                                        </FormField>

                                        <FormField label="Pin Code" required half>
                                            <input required type="text" name="pincode" value={formData.pincode} onChange={handleChange} maxLength={6} readOnly={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="6-digit PIN" />
                                        </FormField>
                                    </div>
                                </Section>

                                {/* Section: Additional Details */}
                                <Section icon={<FileText className="w-4 h-4" />} title="Step 3 — Additional Details" subtitle="Please fill in the remaining information.">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <FormField label="Mother's Name" required half>
                                            <input required type="text" name="mothers_name" value={formData.mothers_name} onChange={handleChange} readOnly={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="Mother's name" />
                                        </FormField>

                                        <FormField label="Father's Name" required half>
                                            <input required type="text" name="fathers_name" value={formData.fathers_name || ''} onChange={handleChange} readOnly={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="Father's name" />
                                        </FormField>

                                        <FormField label="Local / Correspondence Address" required>
                                            <div className="flex items-center gap-2 mb-2">
                                                <input
                                                    type="checkbox"
                                                    id="sameAddress"
                                                    checked={sameAddress}
                                                    onChange={(e) => {
                                                        setSameAddress(e.target.checked);
                                                        if (!e.target.checked) setFormData(p => ({ ...p, local_address: '' }));
                                                    }}
                                                    disabled={isReviewing}
                                                    className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 disabled:opacity-50"
                                                />
                                                <label htmlFor="sameAddress" className="text-xs font-semibold text-slate-600 cursor-pointer">
                                                    Same as Permanent Address
                                                </label>
                                            </div>
                                            <textarea
                                                required
                                                name="local_address"
                                                value={formData.local_address}
                                                onChange={handleChange}
                                                readOnly={sameAddress || isReviewing}
                                                rows={3}
                                                className={`${inputCls} ${sameAddress || isReviewing ? 'bg-slate-100 border-indigo-100 cursor-not-allowed' : ''}`}
                                                placeholder={sameAddress ? "Copied from permanent address" : "Local address"}
                                            />
                                        </FormField>

                                        <FormField label="Mobile (Self / Parent)" required half>
                                            <input required type="tel" name="mobile_number_self" value={formData.mobile_number_self} onChange={handleChange} maxLength={10} readOnly={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="10-digit mobile" />
                                        </FormField>

                                        <FormField label="Guardian's Mobile" half>
                                            <input type="tel" name="mobile_number_guardian" value={formData.mobile_number_guardian} onChange={handleChange} maxLength={10} readOnly={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="Guardian's mobile (optional)" />
                                        </FormField>

                                        <FormField label="Email ID" half>
                                            <input type="email" name="email_id" value={formData.email_id} onChange={handleChange} readOnly={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="Email Address" />
                                        </FormField>

                                        <FormField label="Religion" half>
                                            <div className="relative">
                                                <select name="religion" value={formData.religion} onChange={handleChange} disabled={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`}>
                                                    <option value="">Select</option>
                                                    {RELIGIONS.map((r) => <option key={r}>{r}</option>)}
                                                </select>
                                            </div>
                                        </FormField>

                                        <FormField label="Caste" half>
                                            <input type="text" name="caste" value={formData.caste} onChange={handleChange} readOnly={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="e.g. Maratha, Brahmin…" />
                                        </FormField>

                                        {admissionChoice === 'transfer' && (
                                            <FormField label="PEN Number" half>
                                                <input type="text" name="pen_number" value={formData.pen_number} onChange={handleChange} readOnly={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="Personal Education Number" />
                                            </FormField>
                                        )}

                                        <FormField label="Category" required half>
                                            <div className="flex flex-wrap gap-2">
                                                {CATEGORIES.map((cat) => (
                                                    <button
                                                        key={cat}
                                                        type="button"
                                                        disabled={isReviewing}
                                                        onClick={() => setFormData((p) => ({ ...p, category: cat }))}
                                                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${formData.category === cat
                                                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-md'
                                                            : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
                                                            } ${isReviewing ? 'opacity-70 cursor-not-allowed' : ''}`}
                                                    >
                                                        {cat}
                                                    </button>
                                                ))}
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

                                        <FormField label="Mother Tongue" half>
                                            <input type="text" name="mother_tongue" value={formData.mother_tongue} onChange={handleChange} readOnly={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="e.g. Marathi, Hindi, English" />
                                        </FormField>

                                        <FormField label="Birth Place" half>
                                            <input type="text" name="birth_place" value={formData.birth_place} onChange={handleChange} readOnly={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="City / Town of Birth" />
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

                                        <FormField label="Grade in which Admission Desired" required>
                                            <div className="relative">
                                                <select required name="grade_admission_desired" value={formData.grade_admission_desired} onChange={handleChange} disabled={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`}>
                                                    <option value="">Select grade</option>
                                                    {GRADES.map((g) => <option key={g}>{g}</option>)}
                                                </select>
                                            </div>
                                        </FormField>

                                        <div className="md:col-span-2 pt-2 border-t border-slate-50">
                                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Previous Schooling (if applicable)</h4>
                                        </div>

                                        <FormField label="Previous School Name" half>
                                            <input type="text" name="last_attended_school" value={formData.last_attended_school} onChange={handleChange} readOnly={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="Name of previous school" />
                                        </FormField>

                                        <FormField label="Previous School Grade" half>
                                            <div className="relative">
                                                <select name="last_school_grade" value={formData.last_school_grade} onChange={handleChange} disabled={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`}>
                                                    <option value="">Select grade</option>
                                                    {GRADES.map((g) => <option key={g}>{g}</option>)}
                                                </select>
                                            </div>
                                        </FormField>

                                        <FormField label="State" required half>
                                            <input required type="text" name="state" value={formData.state || ''} onChange={handleChange} readOnly={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="e.g. Maharashtra" />
                                        </FormField>

                                        <FormField label="Nationality" required half>
                                            <input required type="text" name="nationality" value={formData.nationality || ''} onChange={handleChange} readOnly={isReviewing} className={`${inputCls} ${isReviewing ? 'bg-slate-100 border-indigo-100' : ''}`} placeholder="e.g. Indian" />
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
                                        className="w-full text-slate-400 text-xs font-medium py-2 hover:text-slate-600 transition-colors"
                                    >
                                        ← Choose Different Admission Type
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
                                    {activeCaptureType === 'front' ? 'Aadhaar Front' : activeCaptureType === 'back' ? 'Aadhaar Back' : 'Transfer Certificate'}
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
