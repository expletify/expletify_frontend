import { apiService } from './api.service';
import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';
import html2canvas from 'html2canvas';
import * as piexif from "piexifjs";

export interface SchoolDetails {
    id: string;
    name: string;
    logo_image_name?: string;
    contact_number?: string;
    other_details?: string;
    school_code?: string;
    address?: string;
    trust_name?: string;
    affiliation_no?: string;
    reg_no?: string;
    school_language?: string;
    registration_number?: string;
    school_email?: string;
    cbsc_affiliation_number?: string;
    udise_number?: string;
    principle_name?: string;
    school_code_org?: string;
    document_generation_limits?: Record<string, number>;
}

export interface AadhaarExtractedData {
    full_name?: string;
    gender?: string;
    aadhaar_number?: string;
    dob?: string;
    permanent_address?: string;
    pincode?: string;
    fathersname?: string;
    full_name_marathi?: string;
    permanent_address_marathi?: string;
    fathers_name_marathi?: string;
}

export interface TransferCertificateExtractedData {
    fullname?: string;
    religion?: string;
    caste?: string;
    fathersname?: string;
    mothersname?: string;
    placeofbirth?: string;
    previous_school_grade?: string;
    previous_school_name?: string;
    pennumber?: string;
    dateofbirth?: string;
    fullname_marathi?: string;
    religion_marathi?: string;
    caste_marathi?: string;
    fathersname_marathi?: string;
    mothersname_marathi?: string;
    placeofbirth_marathi?: string;
    previous_school_name_marathi?: string;
    dob_words_marathi?: string;
}

export interface AdmissionPayload {
    full_name: string;
    gender: string;
    aadhaar_number: string;
    dob: string;
    permanent_address: string;
    pincode: string;
    mothers_name: string;
    local_address: string;
    mobile_number_self: string;
    mobile_number_guardian?: string;
    religion?: string;
    caste?: string;
    category?: string;
    grade_admission_desired: string;
    declaration_accepted: boolean;
    blood_group?: string;
    mother_tongue?: string;
    disability?: string;
    disability_type?: string;
    email_id?: string;
    birth_place?: string;
    grn?: string;
    admission_type?: string;
    first_admitted_into?: string;
    current_standard?: string;
    fees_structure?: string;
    student_id?: string;
    board_registration_no?: string;
    current_division?: string;
    current_roll_number?: string;
    apar_id?: string;
    pen_number?: string;
    last_attended_school?: string;
    last_school_grade?: string;
    fathers_name?: string;
    state?: string;
    nationality?: string;
    createdAt?: string;
    admission_date?: string;
    student_uid?: string;
    class_at_departure?: string;
    issue_date?: string;
    reason_for_leaving?: string;
    remark?: string;
    sl_no?: string;
    exam_taken_result?: string;
    subjects_studied?: string;
    promotion_qualified?: string;
    total_working_days?: string;
    days_present?: string;
    conduct?: string;
    application_date?: string;
    admission_no?: string;
    academic_year?: string;
    student_photo?: string;
    numeric_id?: string;
    alphanumeric_id?: string;
    attendance_percentage?: string;
    parent_occupation?: string;
    birth_place_taluka?: string;
    birth_place_district?: string;
    guardian_relation_with_student?: string;
}

export interface AdmissionPayloadLingual extends AdmissionPayload {
    lingual_details?: {
        full_name_marathi?: string;
        permanent_address_marathi?: string;
        local_address_marathi?: string;
        mothers_name_marathi?: string;
        fathers_name_marathi?: string;
        birth_place_marathi?: string;
        caste_marathi?: string;
        religion_marathi?: string;
        mother_tongue_marathi?: string;
        last_attended_school_marathi?: string;
        parent_occupation_marathi?: string;
        dob_words_marathi?: string;
        birth_place_taluka_marathi?: string;
        birth_place_district_marathi?: string;
        guardian_relation_with_student_marathi?: string;
    };
}
export interface StudentFormPayload {
    full_name: string;
    dob: string;
    detailed_address: string;
    blood_group?: string;
    father_contact_number?: string;
    mother_contact_number?: string;
}

export interface CertificateField {
    id: string;
    template_id: string;
    field_key: string;
    field_label: string;
    field_type: 'text' | 'number' | 'date' | 'select' | 'photo' | 'textarea';
    is_required: boolean;
    field_options?: string | null; // JSON array string for 'select' type, e.g. '["Option A","Option B"]'
    is_bilingual?: 'Y' | 'N';
}

export interface CertificateTemplate {
    id: string;
    school_id: string;
    template_type: string;
    template_name: string;
    html_content: string;
    page_size: string;
    margin?: string;
    is_active: boolean;
    fields?: CertificateField[];
}

export interface DashboardStats {
    totalSchools: number;
    totalStudents: number;
    recentAdmissions: number;
    activeTemplates: number;
}

export interface SchoolWithCounts extends SchoolDetails {
    studentCount: number;
    adminCount: number;
    templateCount: number;
}

export interface SchoolAdmin {
    id: string;
    name: string;
    email: string;
    school_id: string;
    createdAt?: string;
}

export interface Teacher {
    id?: string;
    school_id?: string;
    full_name: string;
    designation?: string;
    dob?: string;
    mobile_number?: string;
    address?: string;
    createdAt?: string;
    updatedAt?: string;
}


export interface TransferCertificateRecord {
    id?: string;
    school_id?: string;
    student_id: string;
    sl_no?: string;
    tc_number?: string;
    admission_no?: string;
    pen_number?: string;
    aadhaar_number?: string;
    full_name: string;
    mothers_name?: string;
    fathers_name?: string;
    dob?: string;
    dob_in_words?: string;
    birth_place?: string;
    nationality?: string;
    religion?: string;
    caste?: string;
    admission_date?: string;
    first_admitted_into?: string;
    current_standard?: string;
    exam_taken_result?: string;
    subjects_studied?: string;
    promotion_qualified?: string;
    total_working_days?: string;
    days_present?: string;
    conduct?: string;
    application_date?: string;
    issue_date?: string;
    reason_for_leaving?: string;
    remark?: string;
    generated_by?: string;
    pdf_url?: string;
    createdAt?: string;
    updatedAt?: string;
}


class SchoolFormService {
    private static instance: SchoolFormService;
    private readonly endpoint = 'school-forms';
    private readonly templateEndpoint = 'certificate-templates';
    private readonly superAdminEndpoint = 'super-admin';
    private readonly teacherEndpoint = 'school-teachers';


    public static getInstance(): SchoolFormService {
        if (!SchoolFormService.instance) {
            SchoolFormService.instance = new SchoolFormService();
        }
        return SchoolFormService.instance;
    }

    public async transliterate(text: string, lang: string = 'mr'): Promise<string> {
        if (!text) return '';
        try {
            const response = await fetch(`https://inputtools.google.com/request?text=${encodeURIComponent(text)}&itc=${lang}-t-i0-und&num=1&cp=0&cs=1&ie=utf-8&oe=utf-8`);
            const data = await response.json();
            if (data[0] === 'SUCCESS' && data[1] && data[1][0] && data[1][0][1]) {
                return data[1][0][1][0] || text;
            }
        } catch (error) {
            console.error('Transliteration failed:', error);
        }
        return text;
    }

    public async translateOrTransliterate(text: string, lang: string = 'mr'): Promise<string> {
        if (!text) return '';
        const trimmed = text.trim();
        try {

            // //if (trimmed.includes(' ')) {
            // const response = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${lang}&dt=t&q=${encodeURIComponent(trimmed)}`);
            // const data = await response.json();
            // if (data && data[0] && data[0][0] && data[0][0][0]) {
            //     return data[0][0][0];
            // }
            //}

            const response = await fetch(`https://inputtools.google.com/request?text=${encodeURIComponent(text)}&itc=${lang}-t-i0-und&num=1&cp=0&cs=1&ie=utf-8&oe=utf-8`);
            const data = await response.json();
            if (data[0] === 'SUCCESS' && data[1] && data[1][0] && data[1][0][1]) {
                return data[1][0][1][0] || text;
            }
        } catch (error) {
            console.error('Translation/Transliteration failed:', error);
        }
        return text;
    }

    public async getSchoolDetails(schoolId: string): Promise<SchoolDetails> {
        return await apiService.get<SchoolDetails>(`${this.endpoint}/school/${schoolId}`);
    }

    public async submitStudentDetails(schoolId: string, data: StudentFormPayload): Promise<any> {
        return await apiService.post2<StudentFormPayload, any>(`${this.endpoint}/school/${schoolId}/submit`, data);
    }

    public async extractAadhaarData(files: File[], isMarathi?: boolean): Promise<AadhaarExtractedData> {
        const formData = new FormData();
        files.forEach((file) => formData.append('files', file));
        formData.append('docType', isMarathi ? 'aadhar_marathi' : 'aadhaar');
        const response = await apiService.post2<FormData, any>('data-extractor/process', formData);
        // Batch API returns array, merge results
        const merged: any = {};
        const results: any[] = Array.isArray(response) ? response : [response];
        results.forEach((r: any) => {
            const fields = r?.extractedFields || r?.data || r || {};
            Object.keys(fields).forEach((k) => {
                if (fields[k] && !merged[k]) merged[k] = fields[k];
            });
        });
        const normalize = (v?: string) => v ? v.replace(/\r?\n|\r/g, ' ').replace(/\s+/g, ' ').trim() : '';

        return {
            full_name: merged.full_name || [merged.firstname, merged.middlename, merged.lastname].filter(Boolean).join(' ') || '',
            gender: merged.gender || '',
            aadhaar_number: merged.aadhaarnumber || merged.aadhaar || '',
            dob: merged.dateofbirth || merged.dob || '',
            permanent_address: normalize(merged.fulladdress || merged.permanent_address),
            pincode: merged.pincode ? String(merged.pincode) : '',
            fathersname: merged.middlename || '',
            full_name_marathi: merged.full_name_marathi || [merged.firstname_marathi, merged.middlename_marathi, merged.lastname_marathi].filter(Boolean).join(' ') || '',
            permanent_address_marathi: merged.fulladdress_marathi || '',
            fathers_name_marathi: merged.middlename_marathi || '',
        };
    }

    public async extractTransferCertificateData(files: File[], isMarathi?: boolean): Promise<TransferCertificateExtractedData> {
        const formData = new FormData();
        files.forEach((file) => formData.append('files', file));
        formData.append('docType', isMarathi ? 'transfercertificate_marathi' : 'transfercertificate');
        const response = await apiService.post2<FormData, any>('data-extractor/process', formData);

        // Batch API returns array, merge results
        const merged: any = {};
        const results: any[] = Array.isArray(response) ? response : [response];
        results.forEach((r: any) => {
            const fields = r?.extractedFields || r?.data || r || {};
            Object.keys(fields).forEach((k) => {
                if (fields[k] && !merged[k]) merged[k] = fields[k];
            });
        });

        return {
            fullname: merged.fullname || '',
            religion: merged.religion || '',
            caste: merged.caste || '',
            fathersname: merged.fathersname || '',
            mothersname: merged.mothersname || '',
            placeofbirth: merged.placeofbirth || '',
            previous_school_grade: merged.previous_school_grade || '',
            previous_school_name: merged.previous_school_name || '',
            pennumber: merged.pennumber || '',
            dateofbirth: merged.dateofbirth || '',
            fullname_marathi: merged.fullname_marathi || '',
            religion_marathi: merged.religion_marathi || '',
            caste_marathi: merged.caste_marathi || '',
            fathersname_marathi: merged.fathersname_marathi || '',
            mothersname_marathi: merged.mothersname_marathi || '',
            placeofbirth_marathi: merged.placeofbirth_marathi || '',
            previous_school_name_marathi: merged.previous_school_name_marathi || '',
            dob_words_marathi: merged.dob_words_marathi || '',
        };
    }

    public async extractOldStudentData(aadhaarFront: File, aadhaarBack: File | null, admissionForm: File): Promise<any> {
        const formData = new FormData();
        formData.append('aadhaar_front', aadhaarFront);
        if (aadhaarBack) {
            formData.append('aadhaar_back', aadhaarBack);
        }
        formData.append('admission_form', admissionForm);

        return await apiService.post2<FormData, any>('data-extractor/process-old-student', formData);
    }

    public async submitAdmission(schoolId: string, data: AdmissionPayload | AdmissionPayloadLingual): Promise<any> {
        return await apiService.post2<AdmissionPayload | AdmissionPayloadLingual, any>(`${this.endpoint}/school/${schoolId}/admission`, data);
    }
    private toCamelCase(str?: string | null) {
        if (!str) return '';
        return str
            .trim()
            .toLowerCase()
            .split(/\s+/)
            .map(word => word ? word.charAt(0).toUpperCase() + word.slice(1) : '')
            .join(' ');
    }
    private convertDateToWords(dateString: string): string {
        if (!dateString || dateString.trim() === '') return '';
        try {
            const parts = dateString.split(/[/\- ]/);
            if (parts.length < 3) return '';

            const [dayStr, monthStr, yearStr] = parts;
            const day = parseInt(dayStr);
            const month = parseInt(monthStr);
            const year = parseInt(yearStr);

            if (isNaN(day) || isNaN(month) || isNaN(year)) return '';

            const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
            const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
            const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
            const ordinals = ['', 'First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth',
                'Eleventh', 'Twelfth', 'Thirteenth', 'Fourteenth', 'Fifteenth', 'Sixteenth', 'Seventeenth', 'Eighteenth', 'Nineteenth',
                'Twentieth', 'Twenty-First', 'Twenty-Second', 'Twenty-Third', 'Twenty-Fourth', 'Twenty-Fifth', 'Twenty-Sixth', 'Twenty-Seventh', 'Twenty-Eighth', 'Twenty-Ninth', 'Thirtieth', 'Thirty-First'];

            const months = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

            const numToWords = (n: number): string => {
                if (n < 10) return ones[n];
                if (n < 20) return teens[n - 10];
                if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 !== 0 ? ' ' + ones[n % 10] : '');
                if (n < 1000) return ones[Math.floor(n / 100)] + ' Hundred' + (n % 100 !== 0 ? ' and ' + numToWords(n % 100) : '');
                if (n < 100000) {
                    if (n >= 1000 && n < 2000) return 'One Thousand ' + (n % 1000 !== 0 ? numToWords(n % 1000) : '');
                    return numToWords(Math.floor(n / 1000)) + ' Thousand ' + (n % 1000 !== 0 ? numToWords(n % 1000) : '');
                }
                return n.toString();
            };

            const dayWord = ordinals[day] || day.toString();
            const monthWord = months[month] || month.toString();
            const yearWord = numToWords(year);

            return `${dayWord} ${monthWord} ${yearWord}`;
        } catch (e) {
            return dateString;
        }
    }

    private drawWrappedRichText(
        pdf: any,
        segments: { text: string; bold: boolean }[],
        x: number,
        y: number,
        maxWidth: number,
        lineHeight: number
    ): number {
        let currentX = x;
        let currentY = y;

        segments.forEach((seg) => {
            pdf.setFont('Times', seg.bold ? 'bold' : 'normal');

            const words = seg.text.split(/(\s+)/);

            words.forEach((word) => {
                if (word === '') return;

                const wordWidth = pdf.getTextWidth(word);

                if (currentX + wordWidth > x + maxWidth && word.trim() !== '') {
                    currentX = x;
                    currentY += lineHeight;
                    // Skip leading space on new line
                    if (word === ' ') return;
                }

                pdf.text(word, currentX, currentY);
                currentX += wordWidth;
            });
        });

        return currentY;
    }

    private async loadImage(src: string): Promise<HTMLImageElement | null> {
        return new Promise((resolve) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => resolve(img);
            img.onerror = () => resolve(null);
            img.src = src;
        });
    }

    /**
     * Converts a local image URL to a base64 data URI string.
     * Use this to embed frontend asset images into HTML sent to generateHighQualityPdf (Puppeteer backend).
     * @param imageUrl - The image URL (e.g. an imported asset path or a relative public path)
     * @returns Base64 data URI string, or empty string on failure
     */
    public async convertAssetToBase64(imageUrl: string): Promise<string> {
        return new Promise((resolve) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => {
                try {
                    const canvas = document.createElement('canvas');
                    canvas.width = img.naturalWidth;
                    canvas.height = img.naturalHeight;
                    const ctx = canvas.getContext('2d');
                    if (ctx) {
                        ctx.drawImage(img, 0, 0);
                        resolve(canvas.toDataURL('image/png'));
                    } else {
                        resolve('');
                    }
                } catch (e) {
                    console.error('Failed to convert image to base64:', e);
                    resolve('');
                }
            };
            img.onerror = () => {
                console.error('Failed to load image for base64 conversion:', imageUrl);
                resolve('');
            };
            img.src = imageUrl;
        });
    }

    /**
     * Processes HTML content by converting all local <img> src attributes to base64 data URIs.
     * This ensures images render correctly when the HTML is sent to Puppeteer on the backend.
     * Skips images that are already base64 or external URLs (http/https).
     */
    public async embedImagesAsBase64(htmlContent: string): Promise<string> {
        const imgRegex = /<img\s+[^>]*src=["']([^"']+)["'][^>]*>/gi;
        const matches = [...htmlContent.matchAll(imgRegex)];

        let processedHtml = htmlContent;
        for (const match of matches) {
            const fullTag = match[0];
            const src = match[1];

            // Skip already-embedded base64 and external URLs
            if (src.startsWith('data:') || src.startsWith('http://') || src.startsWith('https://')) {
                continue;
            }

            const base64 = await this.convertAssetToBase64(src);
            if (base64) {
                processedHtml = processedHtml.replace(src, base64);
            }
        }

        return processedHtml;
    }

    public async generateAdmissionPdf(
        schoolDetails: SchoolDetails,
        formData: AdmissionPayload
    ): Promise<string | null> {
        try {
            const pdf = new jsPDF('p', 'mm', 'a4');
            const PW = 210;
            const PH = 297;
            const M = 8;                   // left/right margin
            const CW = PW - M * 2;          // content width = 194 mm
            let y = 6;

            const val = (v?: string) => (v?.trim() ?? '');

            // ── Colour Palette (matched from image) ───────────────────────
            const headerBlue: [number, number, number] = [46, 49, 146];
            const headerRed: [number, number, number] = [237, 28, 36];
            const rowBg: [number, number, number] = [255, 255, 255];
            const cellBdr: [number, number, number] = [0, 0, 0];
            const white: [number, number, number] = [255, 255, 255];
            const black: [number, number, number] = [0, 0, 0];
            const red: [number, number, number] = [237, 28, 36];
            const grey: [number, number, number] = [100, 100, 100];
            const darkTxt: [number, number, number] = [0, 0, 0];

            const sf = (c: [number, number, number]) => pdf.setFillColor(...c);
            const sd = (c: [number, number, number]) => pdf.setDrawColor(...c);
            const sc = (c: [number, number, number]) => pdf.setTextColor(...c);


            y = 5;
            // 1. Trust Name (Centered at very top)
            pdf.setFontSize(12); pdf.setFont('Times', 'bold'); sc(black);
            const trustName = schoolDetails.trust_name ?? "Rajmata Jijau Bahu-uddeshiya Shikshan Prasarak Mandal's";
            pdf.text(trustName, PW / 2, y, { align: 'center' });
            y += 7;

            // 2. Affiliation (Left) and Reg No / School Code (Right)
            sc(black); pdf.setFont('Times', 'bold');
            pdf.setFontSize(12);
            const affNo = schoolDetails.cbsc_affiliation_number ?? schoolDetails.affiliation_no ?? '1131205';
            pdf.text(`CBSE Affiliation No. ${affNo}`, M, y);

            pdf.setFontSize(12);
            const regNo = schoolDetails.registration_number ?? schoolDetails.reg_no ?? 'F/15284/Ltr';
            pdf.text(`Reg.No. ${regNo}`, PW - M, y - 2, { align: 'right' });
            pdf.setFontSize(12);
            y += 1;
            const sCode = schoolDetails.school_code_org ?? schoolDetails.school_code ?? '31192';
            const udise = schoolDetails.udise_number ? ` | UDISE: ${schoolDetails.udise_number}` : '';
            pdf.text(`School Code : ${sCode}${udise}`, PW - M, y + 2, { align: 'right' });
            y += 3;

            // 3. Logo and School Name
            const logoPath = schoolDetails.logo_image_name
                ? `/school-logos/${schoolDetails.logo_image_name}`
                : '/school-logos/school_logo.png';

            const logo = await this.loadImage(logoPath);
            if (logo) {
                // Logo on the left
                pdf.addImage(logo, 'PNG', M - 2, y, 22, 22);
            }

            // "Kilbil" with alternating colors
            const kilbil = "Kilbil";
            let kX = M + 23;
            pdf.setFontSize(48); pdf.setFont('helvetica', 'bold');
            for (let i = 0; i < kilbil.length; i++) {
                sc(kilbil[i].toLowerCase() === 'i' ? headerRed : headerBlue);
                pdf.text(kilbil[i], kX, y + 16);
                kX += pdf.getTextWidth(kilbil[i]);
            }

            // " NATIONAL SCHOOL" in Blue
            sc(headerBlue); pdf.setFontSize(36);
            pdf.text(" NATIONAL SCHOOL", kX, y + 16);
            y += 21;

            // 4. Address Line (Centered)
            pdf.setFontSize(12); pdf.setFont('Times', 'bold'); sc(black);
            const addr = schoolDetails.address ?? "S.N.17/2 Jawalga, Tq.Ahmedpur Dist. Latur";
            const contact = schoolDetails.contact_number ?? "9403319931, 9404681608";
            const addressLine = `${addr} Cell. ${contact}`;
            pdf.text(addressLine, PW / 2, y + 2, { align: 'center' });
            y += 6;

            // 5. Red Horizontal Line
            sd(headerRed); pdf.setLineWidth(1.2);
            pdf.line(M - 3, y, PW - M + 3, y);
            //y += 2;

            // 6. ADMISSION FORM Pill-Box
            const AF_W = 55; const AF_H = 8;
            const AF_X = (PW - AF_W) / 2;
            sf(headerRed); sd(headerRed);
            // Draw a rectangle with rounded corners only at the bottom
            // Strategy: Draw roundedRect for all corners, then draw a sharp rect on top half to overwrite top corners
            const radius = 3;
            pdf.roundedRect(AF_X, y, AF_W, AF_H, radius, radius, 'FD');
            pdf.rect(AF_X, y, AF_W, AF_H / 2, 'FD');

            pdf.setFontSize(13); pdf.setFont('Times', 'bold'); sc(white);
            pdf.text('ADMISSION FORM', AF_X + AF_W / 2, y + 5.5, { align: 'center' });
            y += 8;

            // 7. Photo Box and Reg No Section
            const PHOTO_W = 32; const PHOTO_H = 38;
            const PHOTO_X = PW - M - PHOTO_W;
            const PHOTO_Y = y + 2;

            sf(white); sd(black); pdf.setLineWidth(0.5);
            pdf.rect(PHOTO_X, PHOTO_Y, PHOTO_W, PHOTO_H, 'FD');
            pdf.setFontSize(10); pdf.setFont('Times', 'normal'); sc(black);
            pdf.text('Photo', PHOTO_X + PHOTO_W / 2, PHOTO_Y + PHOTO_H / 2 + 2, { align: 'center' });

            pdf.setFontSize(11); pdf.setFont('Times', 'bold'); sc(black);
            pdf.text('Reg.No.', M, y + 6);
            y += 12;

            pdf.setFont('Times', 'bold'); pdf.setFontSize(11); sc(black);
            pdf.text('To,', M, y); y += 6;
            pdf.text('The Principal,', M, y); y += 10;

            pdf.setFontSize(10.5); sc(black);
            pdf.text('Dear Sir,', M, y); y += 5;
            const schoolNameDisplay = val(schoolDetails.name) || 'Kilbil National School';
            const intro = `      I desire to admit My son/daughter as pupil in ${schoolNameDisplay}, Jawalga Tq.Ahmedpur. I agreed to the terms mentioned in the prospectus.`;
            const introLines = pdf.splitTextToSize(intro, PHOTO_X - M - 6);
            pdf.text(introLines, M, y);
            y += introLines.length * 5;

            if (y < PHOTO_Y + PHOTO_H + 1) y = PHOTO_Y + PHOTO_H + 1;

            // 5. Form Table
            const ROW = 9.5;                // Increased for better spacing
            const MID = M + CW / 2;

            const drawRow = (h: number = ROW) => {
                sf(rowBg); sd(cellBdr); pdf.setLineWidth(0.3);
                pdf.rect(M, y, CW, h, 'FD');
            };
            const vline = (x: number, h: number = ROW) => {
                sd(cellBdr); pdf.setLineWidth(0.3);
                pdf.line(x, y, x, y + h);
            };
            const lbl = (text: string, lx: number, ly: number) => {
                pdf.setFont('Times', 'bold'); pdf.setFontSize(9.5); sc(black);
                pdf.text(text, lx, ly);
            };
            const charBoxes = (str: string, sx: number, bw: number, count: number, gap = 0.9, rh = ROW) => {
                const boxH = 6;
                const boxY = y + (rh - boxH) / 2;
                const w = bw + Math.max(0, gap - 0.5); // Slightly widen digits to match previous total width
                const fieldW = count * w;

                sf(white); sd(cellBdr); pdf.setLineWidth(0.3);
                pdf.rect(sx, boxY, fieldW, boxH, 'FD'); // Single clean box

                for (let i = 0; i < count; i++) {
                    const bx = sx + i * w;
                    if (i > 0) {
                        pdf.line(bx, boxY, bx, boxY + boxH); // Vertical separating line
                    }
                    if (str[i]) {
                        pdf.setFont('Times', 'bold'); pdf.setFontSize(9); sc(black);
                        pdf.text(str[i], bx + w / 2, boxY + 4.5, { align: 'center' });
                    }
                }
            };
            const chkBox = (cx: number, checked: boolean) => {
                const bSize = 4;
                const bY = y + (ROW - bSize) / 2;
                sf(white); sd(cellBdr); pdf.setLineWidth(0.2);
                pdf.rect(cx, bY, bSize, bSize, 'FD');
                if (checked) {
                    sd(black); pdf.setLineWidth(0.35);
                    pdf.line(cx + 0.7, bY + 1.8, cx + 1.5, bY + 2.7);
                    pdf.line(cx + 1.5, bY + 2.7, cx + 2.9, bY + 0.8);
                }
            };
            const cy = (h: number = ROW) => y + h / 2 + 1.2;

            // Pupil's Name
            drawRow(10);
            lbl("Pupil's Name :", M + 1, y + 6);
            const LZONE = 36;
            vline(M + LZONE, 10);

            /* 
            // Commenting existing code for Surname, Name, Middle Name
            const nameParts = (val(formData.full_name) + '   ').split(/\s+/);
            const colW = (CW - LZONE) / 3;
            ['Surname', 'Name', 'Middle Name'].forEach((ph, i) => {
                const cx2 = M + LZONE + i * colW;
                if (i > 0) vline(cx2, 10);
                pdf.setFont('helvetica', 'normal'); pdf.setFontSize(8); sc(grey);
                pdf.text(ph, cx2 + colW / 2, y + 3, { align: 'center' });
                let value = '';
                if (i === 0) value = nameParts[2]; // Surname
                if (i === 1) value = nameParts[0]; // Name
                if (i === 2) value = nameParts[1]; // Middle Name
                if (value) {
                    sc(darkTxt);
                    pdf.setFont('helvetica', 'bold');
                    pdf.setFontSize(10);
                    value = this.toCamelCase(value);
                    pdf.text(value, cx2 + colW / 2, y + 7.5, { align: 'center' });
                }
            });
            */

            // New logic: Single row for Fullname as per Aadhaar
            //pdf.setFont('helvetica', 'normal'); pdf.setFontSize(8); sc(grey);
            const centerX = M + LZONE + (CW - LZONE) / 2;
            //pdf.text("Full   Name", centerX, y + 3, { align: 'center' });

            if (formData.full_name) {
                sc(darkTxt);
                pdf.setFont('Times', 'bold');
                pdf.setFontSize(10);
                // Centering the name with ample space between words
                const wordGap = '   ';
                const formattedName = this.toCamelCase(formData.full_name).split(/\s+/).join(wordGap);
                pdf.text(formattedName, M + 40, y + 6);
            }
            y += 10;

            // Aadhaar No
            drawRow();
            lbl('Aadhar No.', M + 1, cy());
            charBoxes(val(formData.aadhaar_number).replace(/\D/g, ''), M + 35, 5, 12, 1);
            y += ROW;

            // Gender | Blood Group | Mother's Name
            drawRow(); vline(MID);
            lbl('Gender :', M + 1, cy());
            const g = val(formData.gender).toLowerCase();
            chkBox(M + 18, g.startsWith('m')); lbl('M', M + 26, cy());
            chkBox(M + 34, g.startsWith('f')); lbl('F', M + 42, cy());

            lbl('Blood Group :', M + 54, cy());
            sc(darkTxt); pdf.setFont('Times', 'bold'); pdf.setFontSize(10);
            pdf.text(val(formData.blood_group), M + 82, cy());

            lbl("Mother's Name :", MID + 2, cy());
            sc(darkTxt); pdf.setFont('Times', 'bold'); pdf.setFontSize(10);
            pdf.text(this.toCamelCase(formData.mothers_name), MID + 34, cy());
            y += ROW;

            // Father's Name | Email
            drawRow(); vline(M + CW - 85);
            lbl("Father's Name :", M + 1, cy());
            sc(darkTxt); pdf.setFont('Times', 'bold'); pdf.setFontSize(10);
            pdf.text(this.toCamelCase(formData.fathers_name), M + 34, cy());

            lbl('Email :', M + CW - 83, cy());
            sc(darkTxt); pdf.setFont('Times', 'bold'); pdf.setFontSize(10);
            pdf.text(val(formData.email_id).toLowerCase(), M + CW - 69, cy());
            y += ROW;

            // Permanent Address
            const PA_H = 14;
            drawRow(PA_H);
            lbl('Permanent Address :', M + 1, y + 6);
            sc(darkTxt); pdf.setFont('Times', 'bold'); pdf.setFontSize(9.5);
            const addrLines = pdf.splitTextToSize(val(formData.permanent_address), CW - 45);
            pdf.text(addrLines.slice(0, 2), M + 43, y + 6);
            y += PA_H;

            // Pin Code | Nationality | Mother Tongue
            drawRow(); vline(M + CW * 0.38); vline(M + CW * 0.68);
            lbl('Pin Code :', M + 1, cy());
            charBoxes(val(formData.pincode).replace(/\D/g, ''), M + 20, 4.5, 6, 1);

            lbl('Nationality :', M + CW * 0.38 + 2, cy());
            pdf.text(this.toCamelCase(formData.nationality || 'Indian'), M + CW * 0.38 + 24, cy());

            lbl('Mother Tongue :', M + CW * 0.68 + 2, cy());
            pdf.text(this.toCamelCase(formData.mother_tongue), M + CW * 0.68 + 34, cy());
            y += ROW;

            // Local Address
            const LA_H = 14;
            drawRow(LA_H);
            lbl('Local Address :', M + 1, y + 6);
            sc(darkTxt); pdf.setFont('Times', 'bold'); pdf.setFontSize(10);
            pdf.text(pdf.splitTextToSize(val(formData.local_address), CW - 38).slice(0, 2), M + 36, y + 6);
            y += LA_H;

            // Mob Self | Guardian
            drawRow(12); vline(MID, 12);
            lbl('Mob. No. Self :', M + 1, cy(12));
            charBoxes(val(formData.mobile_number_self).replace(/\D/g, ''), M + 32, 4.5, 10, 1, 12);
            lbl('Guardian :', MID + 2, cy(12));
            charBoxes(val(formData.mobile_number_guardian).replace(/\D/g, ''), MID + 24, 4.5, 10, 1, 12);
            y += 12;

            // DOB | Place of Birth
            drawRow(12); vline(MID, 12);
            lbl('Date of Birth :', M + 1, cy(12));
            const dob = val(formData.dob).replace(/\D/g, '');
            let dobX = M + 26;
            const drawDobComb = (part: string, labels: string[]) => {
                const len = labels.length;
                const bW = 5.0; // Increased width per cell to match charBoxes (mobile number boxes)
                sf(white); sd(cellBdr); pdf.setLineWidth(0.3);
                pdf.rect(dobX, y + 3, len * bW, 6, 'FD');
                for (let i = 0; i < len; i++) {
                    const bx = dobX + i * bW;
                    if (i > 0) pdf.line(bx, y + 3, bx, y + 9);
                    sc(part[i] ? black : grey); pdf.setFontSize(10);
                    pdf.text(part[i] || labels[i], bx + bW / 2, y + 7.5, { align: 'center' });
                }
                dobX += len * bW + 2.5;
            };
            pdf.setFont('Times', 'bold'); sc(black);
            drawDobComb(dob.slice(0, 2), ['D', 'D']);
            pdf.text('/', dobX - 0.5, cy(12)); dobX += 2.5;
            drawDobComb(dob.slice(2, 4), ['M', 'M']);
            pdf.text('/', dobX - 0.5, cy(12)); dobX += 2.5;
            drawDobComb(dob.slice(4, 8), ['Y', 'Y', 'Y', 'Y']);
            lbl('Place of Birth :', MID + 2, cy(12));
            sc(darkTxt); pdf.setFont('Times', 'bold');
            pdf.text(this.toCamelCase(formData.birth_place), MID + 30, cy(12));
            y += 12;

            // Religion | Caste
            drawRow(); vline(MID);
            lbl('Religion :', M + 1, cy());
            sc(darkTxt); pdf.setFont('Times', 'bold');
            pdf.text(this.toCamelCase(formData.religion), M + 22, cy());
            lbl('Caste :', MID + 2, cy());
            pdf.text(this.toCamelCase(formData.caste), MID + 20, cy());
            y += ROW;

            // Category | Disability
            drawRow(); vline(MID);
            lbl('Category :', M + 1, cy());
            const cat = val(formData.category).toUpperCase();
            let catX = M + 19;
            ['SC', 'ST', 'OBC', 'GEN', 'OTH'].forEach((c) => {
                chkBox(catX, cat.includes(c));
                pdf.setFontSize(8.5); lbl(c, catX + 6.5, cy());
                catX += 14.5;
            });

            lbl('Disability :', MID + 2, cy());
            const dis = val(formData.disability).toLowerCase();
            chkBox(MID + 22, dis === 'yes'); lbl('Yes', MID + 30, cy());
            chkBox(MID + 42, dis !== 'yes'); lbl('No', MID + 50, cy());
            if (dis === 'yes') {
                pdf.setFontSize(9); sc(grey);
                pdf.text(`(${val(formData.disability_type)})`, MID + 60, cy());
            }
            y += ROW;

            // Previous School & Grade
            const schoolSplit = M + CW * 0.65;
            drawRow(); vline(schoolSplit);
            lbl('Previous School Name :', M + 1, cy());
            sc(darkTxt); pdf.setFont('Times', 'bold'); pdf.setFontSize(10);
            pdf.text(val(formData.last_attended_school), M + 42, cy());

            lbl('Previous Grade :', schoolSplit + 2, cy());
            sc(darkTxt); pdf.setFont('Times', 'bold'); pdf.setFontSize(10);
            pdf.text(val(formData.last_school_grade), schoolSplit + 30, cy());
            y += ROW + 4;

            // Declaration
            pdf.setFontSize(10.5); sc(black); pdf.setFont('Times', 'normal');
            const decl = '      I hereby declare that the above information is true and correct to the best of my knowledge. I accept and will strictly abide by the rules and regulation at all times. I am willing to accept the changes that may be brought above from time to time. I will not hold the school management responsible for any unforeseen accident of my child.';
            pdf.text(pdf.splitTextToSize(decl, CW), M, y);
            y += 21;

            pdf.setFont('Times', 'bold'); pdf.setFontSize(11);
            const displayDate = formData.admission_date;
            pdf.text(`Date of Admission : ${displayDate || '   /    / 20'}`, M, y);
            pdf.text("Parent's Sign.", M + CW, y, { align: 'right' });
            y += 3;

            // Office Use Only
            // Dashed separator
            if (typeof pdf.setLineDashPattern === 'function') {
                pdf.setLineDashPattern([2, 2], 0);
            } else if (typeof (pdf as any).setLineDash === 'function') {
                (pdf as any).setLineDash([2, 2]);
            }
            sd(grey); pdf.setLineWidth(0.4);
            pdf.line(M, y, M + CW, y);
            if (typeof pdf.setLineDashPattern === 'function') {
                pdf.setLineDashPattern([], 0);
            } else if (typeof (pdf as any).setLineDash === 'function') {
                (pdf as any).setLineDash([]);
            }
            y += 7;

            sc(red); pdf.setFontSize(11); pdf.setFont('Times', 'bold');
            pdf.text('For Office Use Only', PW / 2, y, { align: 'center' });
            y += 5;

            sc(black); pdf.setFontSize(10); pdf.setFont('Times', 'normal');
            pdf.text('Student Name', M, y);
            sd(black); pdf.setLineWidth(0.5);
            pdf.line(M + 26, y + 1, PW - M, y + 1);
            sc(darkTxt); pdf.setFont('Times', 'bold');
            pdf.text(this.toCamelCase(val(formData.full_name)), M + 30, y);
            y += 10;

            sc(black); pdf.setFont('Times', 'normal');
            pdf.text('Grade in which admission desired :', M, y);
            pdf.line(M + 57, y + 1, PW - M - 60, y + 1);
            sc(darkTxt); pdf.setFont('Times', 'bold');
            pdf.text(val(formData.grade_admission_desired), M + 61, y);
            y += 16;

            // sd(grey); pdf.setLineWidth(0.3);
            // pdf.line(M, y, PW - M, y);
            // y += 8;
            pdf.setFont('Times', 'normal');
            pdf.text(`Date : ${displayDate || '   /    / 20'}`, M, y);
            pdf.text('Clerk Sign.', M + CW * 0.25, y, { align: 'center' });
            pdf.text('C.T. Sign.', M + CW * 0.55, y, { align: 'center' });
            const principalLabel = schoolDetails.principle_name ? `Principal (${schoolDetails.principle_name})` : 'Principal';
            pdf.text(principalLabel, PW - M - 15, y, { align: 'right' });

            const blob = pdf.output('blob');
            return URL.createObjectURL(blob);
        } catch (err) {
            console.error('PDF generation failed', err);
            return null;
        }
    }

    // public async generateIdCardPdf(
    //     schoolDetails: SchoolDetails,
    //     student: AdmissionPayload,
    //     photoDataUrl?: string | null
    // ): Promise<string | null> {
    //     try {
    //         // CR80 standard ID card: 85.6mm x 53.98mm (portrait → swap to 53.98 x 85.6)
    //         const W = 53.98;
    //         const H = 85.6;
    //         const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: [W, H] });
    //         const M = 2.5; // margin
    //         const CW = W - M * 2;
    //         let y = 0;

    //         const val = (v?: string) => (v?.trim() ?? '');

    //         // Colour Palette
    //         const headerBg: [number, number, number] = [220, 232, 245];
    //         const headerBlue: [number, number, number] = [46, 49, 146];
    //         const headerRed: [number, number, number] = [237, 28, 36];
    //         const white: [number, number, number] = [255, 255, 255];
    //         const black: [number, number, number] = [0, 0, 0];
    //         const lightCyan: [number, number, number] = [180, 220, 230];

    //         const sf = (c: [number, number, number]) => pdf.setFillColor(...c);
    //         const sd = (c: [number, number, number]) => pdf.setDrawColor(...c);
    //         const sc = (c: [number, number, number]) => pdf.setTextColor(...c);

    //         // ── HEADER BACKGROUND ──
    //         sf(headerBg);
    //         pdf.rect(0, 0, W, 19, 'F');

    //         // Trust Name
    //         y = 3;
    //         pdf.setFontSize(4.5); pdf.setFont('helvetica', 'italic'); sc(black);
    //         const trustName = schoolDetails.trust_name ?? "Rajmata Jijau Bahu-uddeshiya Shikshan Prasarak Mandal's";
    //         pdf.text(trustName, W / 2, y, { align: 'center' });
    //         y += 2.5;

    //         // Affiliation
    //         pdf.setFontSize(4); pdf.setFont('helvetica', 'bold'); sc(black);
    //         const affNo = schoolDetails.affiliation_no ?? '1131205';
    //         pdf.text(`CBSE Affiliation No. ${affNo}`, W - M - 1, y, { align: 'right' });
    //         y += 1;

    //         // Logo
    //         const logoPath = schoolDetails.logo_image_name
    //             ? `/school-logos/${schoolDetails.logo_image_name}`
    //             : '/school-logos/school_logo.png';
    //         const logo = await this.loadImage(logoPath);
    //         if (logo) {
    //             // White circle behind logo to mask square background
    //             sf(headerBg); sd(headerBg);
    //             pdf.circle(M + 5, y + 4, 6.5, 'F');
    //             pdf.addImage(logo, 'PNG', M, y - 1, 10, 10);
    //         }

    //         // Kilbil text with alternating colors
    //         const kilbil = "Kilbil";
    //         let kX = M + 13;
    //         pdf.setFontSize(18); pdf.setFont('helvetica', 'bold');
    //         for (let i = 0; i < kilbil.length; i++) {
    //             sc(kilbil[i].toLowerCase() === 'i' ? headerRed : headerBlue);
    //             pdf.text(kilbil[i], kX, y + 5.5);
    //             kX += pdf.getTextWidth(kilbil[i]);
    //         }

    //         // NATIONAL SCHOOL
    //         y += 9;
    //         sc(headerBlue); pdf.setFontSize(7.5); pdf.setFont('helvetica', 'bold');
    //         pdf.text('NATIONAL SCHOOL', W / 2, y, { align: 'center' });
    //         y += 1.5;

    //         // Address
    //         pdf.setFontSize(3.5); pdf.setFont('helvetica', 'bold'); sc(black);
    //         const addr = schoolDetails.address ?? 'S.N.17/2 Jawalga Village, Ahmedpur Dist.Latur-413 515';
    //         pdf.text(addr, W / 2, y, { align: 'center' });
    //         y += 1.5;

    //         // Phone
    //         const phone = schoolDetails.contact_number ?? 'Cell.9403319931, 9404681608';
    //         pdf.setFontSize(3.5); pdf.setFont('helvetica', 'bold'); sc(headerBlue);
    //         pdf.text(phone, W / 2, y, { align: 'center' });
    //         y = 20;

    //         // ── ID CARD BANNER ──
    //         const bannerW = 28; const bannerH = 3;
    //         const bannerX = (W - bannerW) / 2;
    //         sf(headerRed); sd(headerRed);
    //         pdf.roundedRect(bannerX, y, bannerW, bannerH, 1.5, 1.5, 'FD');
    //         pdf.setFontSize(5); pdf.setFont('helvetica', 'bold'); sc(white);
    //         pdf.text('ID CARD', W / 2, y + 2, { align: 'center' });
    //         y += bannerH + 2;

    //         // ── PHOTO AREA ──
    //         const PHOTO_W = 20;
    //         const PHOTO_H = 22;
    //         const PHOTO_X = (W - PHOTO_W) / 2;
    //         const PHOTO_Y = y;

    //         // Light cyan circle behind photo
    //         sf(lightCyan); sd(lightCyan);
    //         const circleR = 10;
    //         pdf.circle(W / 2, PHOTO_Y + PHOTO_H / 2 + 1, circleR, 'F');

    //         // Photo border
    //         sf(white); sd([100, 160, 170]); pdf.setLineWidth(0.3);
    //         pdf.rect(PHOTO_X, PHOTO_Y, PHOTO_W, PHOTO_H, 'FD');

    //         // Embed photo if provided
    //         if (photoDataUrl) {
    //             try {
    //                 pdf.addImage(photoDataUrl, 'JPEG', PHOTO_X + 0.5, PHOTO_Y + 0.5, PHOTO_W - 1, PHOTO_H - 1);
    //             } catch (e) {
    //                 console.warn('Failed to embed photo in ID card', e);
    //             }
    //         }

    //         y = PHOTO_Y + PHOTO_H + 3;

    //         // ── STUDENT DETAILS ──
    //         const fieldRows: { label: string; value: string }[] = [
    //             { label: 'Name', value: this.toCamelCase(val(student.full_name)) },
    //             { label: 'DOB', value: val(student.dob) },
    //             { label: 'Adhar No', value: val(student.aadhaar_number) },
    //             { label: 'Address', value: val(student.permanent_address || student.local_address) },
    //             { label: 'Cell No', value: val(student.mobile_number_self || student.mobile_number_guardian) },
    //         ];

    //         const LBL_W = 14;
    //         pdf.setFontSize(5.5);
    //         for (const row of fieldRows) {
    //             pdf.setFont('helvetica', 'bold'); sc(black);
    //             pdf.text(`${row.label}`, M + 1, y);
    //             pdf.text(':', M + LBL_W, y);
    //             pdf.setFont('helvetica', 'normal'); sc([50, 50, 50]);
    //             const lines = pdf.splitTextToSize(row.value, CW - LBL_W - 3);
    //             pdf.text(lines.slice(0, 2), M + LBL_W + 2, y);
    //             y += Math.max(lines.length, 1) * 2.8 + 0.5;
    //         }

    //         // ── PRINCIPAL SIGNATURE ──
    //         y += 1;
    //         const signImg = await this.loadImage('/school-logos/principal_sign.png');
    //         if (signImg) {
    //             const signW = 14;
    //             const signH = 7;
    //             const signX = (W - signW) / 2;
    //             pdf.addImage(signImg, 'PNG', signX, y, signW, signH);
    //             y += signH + 0.5;
    //         }

    //         // "Principal" label
    //         pdf.setFontSize(5); pdf.setFont('helvetica', 'bold'); sc(black);
    //         pdf.text('Principal', W / 2, y + 1.5, { align: 'center' });

    //         const blob = pdf.output('blob');
    //         return URL.createObjectURL(blob);
    //     } catch (err) {
    //         console.error('ID Card PDF generation failed', err);
    //         return null;
    //     }
    // }

    // public async generateIdCardPdf(
    //     schoolDetails: SchoolDetails,
    //     student: AdmissionPayload,
    //     photoURL?: string | null
    // ): Promise<string | null> {
    //     try {
    //         const logoPath = schoolDetails.logo_image_name
    //             ? `/school-logos/${schoolDetails.logo_image_name}`
    //             : '/school-logos/school_logo.png';
    //         const logoImage = await this.loadImage(logoPath);
    //         const signImg = await this.loadImage('/school-logos/principal_sign.png');

    //         const vals = {
    //             name: student.full_name,
    //             // reg: student.grn || '',
    //             dob: student.dob,
    //             adhar: student.aadhaar_number,
    //             addr: student.local_address || student.permanent_address || '',
    //             cell: [student.mobile_number_self, student.mobile_number_guardian].filter(Boolean).join(' / '),
    //         };

    //         const W = 86, H = 140;
    //         const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: [W, H] });

    //         /* Palette */
    //         const peach = [253, 235, 218];
    //         const teal = [58, 145, 155]; // Adjusted for the central circle
    //         const ltBlue = [212, 240, 255]; // Address bar
    //         const pink = [210, 20, 90]; // "ID CARD" text
    //         const navy = [50, 60, 140]; // "NATIONAL SCHOOL"
    //         const red = [210, 45, 60]; // "Kilbil"
    //         const blk = [20, 20, 20];
    //         const white = [255, 255, 255];

    //         // Card background (white by default)
    //         doc.setFillColor(white[0], white[1], white[2]);
    //         doc.rect(0, 0, W, H, 'F');

    //         /* ── 1. PEACH TOP SECTION ── */
    //         const topH = 28;
    //         doc.setFillColor(peach[0], peach[1], peach[2]);
    //         doc.rect(0, 0, W, topH, 'F');

    //         // Trust Name (Centered, single line)
    //         doc.setFontSize(8);
    //         doc.setFont('Times', 'normal');
    //         doc.setTextColor(blk[0], blk[1], blk[2]);
    //         const trustName = schoolDetails.trust_name || "Rajmata Jijau Bahu-uddeshiya Shikshan Prasarak Mandal's";
    //         doc.text(trustName, W / 2, 4, { align: 'center' });

    //         // Affiliation No (Right aligned, slightly lower)
    //         doc.setFontSize(6);
    //         doc.setFont('Times', 'bold');
    //         doc.text(`CBSE Affiliation No. ${schoolDetails.affiliation_no || '1131205'}`, W - 3, 7.5, { align: 'right' });

    //         // Logo Box
    //         const lx = 4, ly = 8.5, lsz = 18;
    //         if (logoImage) {
    //             doc.addImage(logoImage, 'PNG', lx, ly, lsz, lsz);
    //         } else {
    //             doc.setDrawColor(teal[0], teal[1], teal[2]);
    //             doc.setFillColor(white[0], white[1], white[2]);
    //             doc.circle(lx + lsz / 2, ly + lsz / 2, lsz / 2, 'FD');
    //         }

    //         // School Name
    //         const nx = lx + lsz + 2;
    //         doc.setFontSize(30);
    //         doc.setFont('helvetica', 'bold');
    //         doc.setTextColor(red[0], red[1], red[2]);
    //         doc.text('Kilbil', nx + 10, 20);

    //         doc.setFontSize(12);
    //         doc.setTextColor(navy[0], navy[1], navy[2]);
    //         doc.text('NATIONAL SCHOOL', nx + 5, 25);

    //         /* ── 2. LIGHT BLUE ADDRESS BAR ── */
    //         const addrY = topH;
    //         const addrH = 10;
    //         doc.setFillColor(ltBlue[0], ltBlue[1], ltBlue[2]);
    //         doc.rect(0, addrY, W, addrH, 'F');

    //         doc.setFontSize(8.5);
    //         doc.setFont('Times', 'normal');
    //         doc.setTextColor(blk[0], blk[1], blk[2]);
    //         doc.text(schoolDetails.address || 'S.N.17/2 Jawalga Village, Ahmedpur Dist.Latur-413 515', W / 2, addrY + 4, { align: 'center' });
    //         doc.text(schoolDetails.contact_number || 'Cell.9403319931, 9404681608', W / 2, addrY + 8, { align: 'center' });

    //         /* ── 3. ID CARD BANNER ── */
    //         const bannerY = addrY + addrH + 4; // 28 + 10 + 4 = 42

    //         const cyan = [100, 200, 230];
    //         doc.setFillColor(cyan[0], cyan[1], cyan[2]);
    //         // left bar graphic
    //         doc.rect(W / 2 - 20, bannerY - 2.5, 9, 3.5, 'F');
    //         // right bar graphic
    //         doc.rect(W / 2 + 11, bannerY - 2.5, 9, 3.5, 'F');

    //         // ID CARD text
    //         doc.setFontSize(10.5);
    //         doc.setFont('Times', 'bold');
    //         doc.setTextColor(pink[0], pink[1], pink[2]);
    //         doc.text('ID CARD', W / 2, bannerY + 1, { align: 'center' });

    //         /* ── 4. PHOTO SECTION ── */
    //         const pW = 26, pH = 34; // Reduced slightly
    //         const pX = W / 2 - pW / 2;
    //         const pY = bannerY + 5; // 42 + 5 = 47

    //         const cx = W / 2;
    //         const cy = pY + pH / 2; // 47 + 17 = 64

    //         // Teal circle background (spanning out of the rect)
    //         doc.setFillColor(teal[0], teal[1], teal[2]);
    //         doc.circle(cx, cy, 16, 'F');

    //         // White photo rectangle with teal border
    //         doc.setFillColor(white[0], white[1], white[2]);
    //         doc.setDrawColor(teal[0], teal[1], teal[2]);
    //         doc.setLineWidth(0.4);
    //         doc.rect(pX, pY, pW, pH, 'FD');

    //         if (photoURL) {
    //             doc.addImage(photoURL, 'PNG', pX + 0.3, pY + 0.3, pW - 0.6, pH - 0.6);
    //         }

    //         /* ── 5. FIELDS SECTION ── */
    //         let currentY = pY + pH + 7; // 47 + 34 + 7 = 88

    //         const fieldLabels = [
    //             { label: 'Name', value: vals.name },
    //             //{ label: 'Reg No', value: vals.reg },
    //             { label: 'DOB', value: vals.dob },
    //             { label: 'Aadhar No', value: vals.adhar },
    //             { label: 'Address', value: vals.addr },
    //             { label: 'Cell No.', value: vals.cell },
    //         ];

    //         const lblX = 7;
    //         const colX = 25;
    //         const valX = 28;

    //         doc.setFontSize(8);
    //         doc.setTextColor(blk[0], blk[1], blk[2]);

    //         fieldLabels.forEach((f) => {
    //             doc.setFont('Times', 'normal');
    //             doc.text(f.label, lblX, currentY);
    //             doc.text(':', colX, currentY);
    //             if (f.value) {
    //                 const stringVal = typeof f.value === 'string' ? f.value : String(f.value);
    //                 const lines = doc.splitTextToSize(stringVal, W - valX - 2);
    //                 doc.text(lines, valX, currentY);
    //                 currentY += (lines.length * 3.5); // Add spacing based on number of wrapped lines
    //             } else {
    //                 currentY += 3.5;
    //             }
    //             currentY += 2; // Fixed spacing between fields
    //         });

    //         /* ── 6. FOOTER ── */
    //         const footY = 135;

    //         // Signature image (right-aligned)
    //         if (signImg) {
    //             const sW = 24, sH = 10;
    //             doc.addImage(signImg as any, 'JPEG', W - sW - 5, footY - sH - 3, sW, sH);
    //         }

    //         doc.setFontSize(9);
    //         doc.setFont('Times', 'normal');
    //         doc.text('Principal', W - 6, footY, { align: 'right' });

    //         // Thin peach border at very bottom
    //         doc.setFillColor(peach[0], peach[1], peach[2]);
    //         doc.rect(0, H - 4, W, 4, 'F');

    //         const blob = doc.output('blob');
    //         return URL.createObjectURL(blob);
    //     } catch (err) {
    //         console.error('ID Card generation failed', err);
    //         return null;
    //     }
    // }

    //  public async generateIdCardImageJpeg(
    //      schoolDetails: SchoolDetails,
    //     student: AdmissionPayload,
    //      photoURL?: string | null
    //  ): Promise<string | null> {
    //     try {
    //          const logoPath = schoolDetails.logo_image_name
    //              ? `/school-logos/${schoolDetails.logo_image_name}`
    //             : '/school-logos/school_logo.png';
    //         const signImgPath = '/school-logos/principal_sign.png';

    //          const vals = {
    //              name: student.full_name,
    //               dob: student.dob,
    //              adhar: student.aadhaar_number,
    //              addr: student.local_address || student.permanent_address || '',
    //              cell: [student.mobile_number_self, student.mobile_number_guardian].filter(Boolean).join(' / '),
    //          };

    //          const container = document.createElement('div');
    //          container.style.position = 'absolute';
    //          container.style.left = '-9999px';
    //          container.style.top = '-9999px';
    //          container.style.width = '54mm';
    //          container.style.height = '86mm';
    //          container.style.backgroundColor = '#ffffff';
    //          container.style.fontFamily = 'Times New Roman, serif';
    //          container.style.boxSizing = 'border-box';
    //          container.style.overflow = 'hidden';

    //          const trustName = schoolDetails.trust_name || "Rajmata Jijau Bahu-uddeshiya Shikshan Prasarak Mandal's";
    //          const affiliation = schoolDetails.affiliation_no || '1131205';
    //          const address = schoolDetails.address || 'S.N.17/2 Jawalga Village, Ahmedpur Dist.Latur-413 515';
    //          const contact = schoolDetails.contact_number || 'Cell.9403319931, 9404681608';

    //          const photoSrc = photoURL || '/placeholder_student.png';

    //          container.innerHTML = `
    //              <div style="background-color: rgb(253, 235, 218); height: 16.5mm; width: 100%; position: absolute; top: 0; left: 0;"></div>

    //              <div style="position: absolute; top: 0.2mm; width: 100%; text-align: center; font-size: 6px; color: rgb(20,20,20); z-index: 10; font-weight: bold;">
    //                  ${trustName}
    //              </div>
    //              <div style="position: absolute; top: 3mm; right: 2mm; text-align: right; font-size: 4px; font-weight: bold; z-index: 10;">
    //                  CBSE Affiliation No. ${affiliation}
    //              </div>

    //              <div style="position: absolute; top: 4mm; left: 2mm; z-index: 10;">
    //                  <img src="${logoPath}" style="width: 12mm; height: 12mm; border-radius: 50%;" crossorigin="anonymous" />
    //              </div>

    //              <div style="position: absolute; top: 5mm; left: 15mm; z-index: 10; display: flex; align-items: baseline;">
    //                  <span style="font-family: helvetica, sans-serif; font-weight: bold; font-size: 18px; color: rgb(210,45,60);">Kilbil</span>
    //                  <span style="font-size: 9px; color: rgb(50,60,140); margin-left: 3px; font-weight: bold;">NATIONAL SCHOOL</span>
    //              </div>

    //              <div style="position: absolute; top: 16.5mm; left: 0; width: 100%; background-color: rgb(212,240,255); height: 6mm; z-index: 10; text-align: center;">
    //                  <div style="font-size: 6px; color: rgb(20,20,20);">${address}</div>
    //                  <div style="font-size: 6px; color: rgb(20,20,20);">${contact}</div>
    //              </div>

    //              <div style="position: absolute; top: 22.5mm; left: 50%; transform: translateX(-50%); z-index: 10; text-align: center;">
    //                  <div style="position: absolute; top: 1mm; left: -14mm; width: 6mm; height: 2.5mm; background-color: rgb(100,200,230);"></div>
    //                  <span style="font-weight: bold; font-size: 9px; color: rgb(210,20,90);">ID CARD</span>
    //                  <div style="position: absolute; top: 1mm; right: -14mm; width: 6mm; height: 2.5mm; background-color: rgb(100,200,230);"></div>

    //              </div>

    //              <div style="position: absolute; top: 34mm; left: 50%; transform: translateX(-50%); z-index: 10; width: 20mm; height: 25mm;">
    //                  <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 28mm; height: 28mm; background-color: rgb(58,145,155); border-radius: 50%; z-index: 1;"></div>
    //                  <div style="position: absolute; top: 0; left: 0; width: 20mm; height: 25mm; background-color: white; border: 0.5mm solid rgb(58,145,155); z-index: 2; box-sizing: border-box; overflow: hidden;">
    //                      <img src="${photoSrc}" style="width: 100%; height: 100%; object-fit: cover;" crossorigin="anonymous" />
    //                  </div>
    //              </div>

    //              <div style="position: absolute; top: 62mm; left: 4mm; width: 46mm; z-index: 10; font-size: 9px; color: rgb(20,20,20); line-height: 1.5;">
    //                  <table style="width: 100%; border-collapse: collapse; font-size: 9px;">
    //                      <tr><td style="width: 14mm; vertical-align: top;">Name</td><td style="width: 2mm; vertical-align: top;">:</td><td style="font-weight: bold;">${vals.name || ''}</td></tr>
    //                      <tr><td style="vertical-align: top;">DOB</td><td style="vertical-align: top;">:</td><td style="font-weight: bold;">${vals.dob || ''}</td></tr>
    //                  <tr><td style="vertical-align: top;">Aadhar No</td><td style="vertical-align: top;">:</td><td style="font-weight: bold;">${vals.adhar || ''}</td></tr>
    //                      <tr><td style="vertical-align: top;">Address</td><td style="vertical-align: top;">:</td><td style="font-weight: bold;">${vals.addr || ''}</td></tr>
    //                      <tr><td style="vertical-align: top;">Cell No.</td><td style="vertical-align: top;">:</td><td style="font-weight: bold;">${vals.cell || ''}</td></tr>
    //                  </table>
    //              </div>

    //              <div style="position: absolute; bottom: 3mm; right: 4mm; text-align: right; z-index: 10;">
    //                  <img src="${signImgPath}" style="width: 18mm; height: 8mm;" crossorigin="anonymous" />
    //                  <div style="font-size: 9px; margin-top: 1mm;">Principal</div>
    //              </div>

    //              <div style="position: absolute; bottom: 0; left: 0; width: 100%; height: 3mm; background-color: rgb(253,235,218); z-index: 10;"></div>
    //          `;

    //          document.body.appendChild(container);

    //          // Wait for images to load
    //          const images = container.getElementsByTagName('img');
    //          await Promise.all(Array.from(images).map(img => {
    //              if (img.complete) return Promise.resolve();
    //              return new Promise(resolve => {
    //                  img.onload = resolve;
    //                  img.onerror = resolve;
    //              });
    //          }));

    //          const canvas = await html2canvas(container, {
    //              scale: 3, 
    //              useCORS: true,
    //              logging: false,
    //              backgroundColor: '#ffffff'
    //          });

    //          document.body.removeChild(container);

    //          return canvas.toDataURL('image/jpeg', 0.95);
    //      } catch (err) {
    //          console.error('ID Card JPEG generation failed', err);
    //          return null;
    //      }
    //  }

    // public async generateIdCardImageJpeg(
    //     schoolDetails: SchoolDetails,
    //     student: AdmissionPayload,
    //     photoURL?: string | null
    // ): Promise<string | null> {
    //     try {
    //         const logoPath = schoolDetails.logo_image_name
    //             ? `/school-logos/${schoolDetails.logo_image_name}`
    //             : '/school-logos/school_logo.png';
    //         const signImgPath = '/school-logos/principal_sign.png';

    //         const vals = {
    //             name: student.full_name,
    //             dob: student.dob,
    //             adhar: student.aadhaar_number,
    //             addr: student.local_address || student.permanent_address || '',
    //             cell: [student.mobile_number_self, student.mobile_number_guardian].filter(Boolean).join(' / '),
    //         };

    //         const trustName = schoolDetails.trust_name || "Rajmata Jijau Bahu-uddeshiya Shikshan Prasarak Mandal's";
    //         const affiliation = schoolDetails.affiliation_no || '1131205';
    //         const address = schoolDetails.address || '17/2 Jawalga Village Taluka Ahmedpur, Dist Latur';
    //         const contact = schoolDetails.contact_number || '9403319931, 9404681608';
    //         const photoSrc = photoURL || '/placeholder_student.png';

    //         const wrapper = document.createElement('div');
    //         wrapper.style.cssText = `
    //          position: fixed;
    //          top: -9999px;
    //          left: -9999px;
    //          width: 0;
    //          height: 0;
    //          overflow: visible;
    //          pointer-events: none;
    //          z-index: -9999;
    //      `;

    //         const container = document.createElement('div');
    //         // Keep mm units — correct for print output
    //         container.style.cssText = `
    //          width: 54mm;
    //          height: 86mm;
    //          background-color: #ffffff;
    //          font-family: Times New Roman, serif;
    //          box-sizing: border-box;
    //          overflow: hidden;
    //          position: relative;
    //      `;

    //         container.innerHTML = `
    //          <!-- Peach header band -->
    //          <div style="position:absolute;top:0;left:0;width:100%;height:16.5mm;background:rgb(253,235,218);"></div>

    //          <!-- Trust name -->
    //          <div style="position:absolute;top:0.2mm;left:0;right:0;text-align:center;font-size:1.5mm;color:rgb(20,20,20);font-weight:bold;padding:0 1mm;line-height:1.3;z-index:10;">
    //              ${trustName}
    //          </div>

    //          <!-- Affiliation -->
    //          <div style="position:absolute;top:2.3mm;right:2mm;text-align:right;font-size:1.5mm;font-weight:bold;z-index:10;color:#333;">
    //              CBSE Affiliation No. ${affiliation}
    //          </div>

    //          <!-- School logo -->
    //          <div style="position:absolute;top:4mm;left:2mm;z-index:10;">
    //              <img src="${logoPath}" style="width:12mm;height:12mm;border-radius:50%;" />
    //          </div>

    //          <!-- School name -->
    //          <div style="position:absolute;top:4.5mm;left:14.5mm;z-index:10;display:flex;gap:1mm;">
    //              <span style="font-family:helvetica,sans-serif;font-weight:bold;font-size:6mm;color:rgb(210,45,60);">Kilbil</span>
    //              <span style="margin-top:20px;font-size:2.2mm;color:rgb(50,60,140);font-weight:bold;">NATIONAL SCHOOL</span>
    //          </div>



    //         <div style="position:absolute;top:16.5mm;left:0;width:100%;background:rgb(212,240,255);height:5mm;z-index:10;text-align:center;">
    //             <div style="margin-top:-3px;font-size:1.5mm;color:rgb(20,20,20);">${address}</div>
    //             <div style="font-size:1.5mm;color:rgb(20,20,20);">${contact}</div>
    //         </div>

    //          <!-- ID CARD label row -->
    //         <div style="position:absolute;top:23mm;left:0;width:100%;z-index:10;">
    //             <table style="width:100%;border-collapse:collapse;">
    //                 <tr>
    //                     <td style="width:40%;padding:0 0 0 1.5mm">
    //                         <div style="height:2.5mm;background:rgb(100,200,230);"></div>
    //                     </td>
    //                     <td>
    //                         <div style="margin-top:-10px;text-align:center;font-weight:bold;font-size:2mm;color:rgb(210,20,90);">ID CARD</div>
    //                     </td>
    //                     <td style="width:40%;padding:0 1.5mm 0  0;">
    //                         <div style="height:2.5mm;background:rgb(100,200,230);"></div>
    //                     </td>
    //                 </tr>
    //             </table>
    //         </div>
    //          <!-- Photo frame -->
    //          <div style="position:absolute;top:29mm;left:50%;transform:translateX(-50%);z-index:10;width:20mm;height:26mm;">
    //              <!-- Teal halo BEHIND photo -->
    //              <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:26mm;height:26mm;background:rgb(58,145,155);border-radius:50%;z-index:1;"></div>
    //              <!-- Photo frame on top -->
    //              <div style="position:absolute;top:0;left:0;width:20mm;height:26mm;background:white;border:0.1mm solid rgb(58,145,155);z-index:2;box-sizing:border-box;overflow:hidden;">
    //                  <img src="${photoSrc}" style="width:100%;height:100%;object-fit:cover;" />
    //              </div>
    //          </div>

    //          <!-- Details table — starts at 45mm, clear of photo which ends at 60mm -->
    //          <div style="position:absolute;top:55mm;left:3mm;right:3mm;z-index:10;font-size:2.3mm;color:rgb(20,20,20);line-height:1.6;">
    //              <table style="width:100%;border-collapse:collapse;font-size:1.8mm;">
    //                  <tr>
    //                      <td style="width:10mm;vertical-align:top;white-space:nowrap;">Name</td>
    //                      <td style="width:2mm;vertical-align:top;">:</td>
    //                      <td style="font-weight:bold;word-break:break-word;">${vals.name || ''}</td>
    //                  </tr>
    //                  <tr>
    //                      <td style="vertical-align:top;">DOB</td>
    //                      <td style="vertical-align:top;">:</td>
    //                      <td style="font-weight:bold;">${vals.dob || ''}</td>
    //                  </tr>
    //                  <tr>
    //                      <td style="vertical-align:top;">Aadhar No</td>
    //                      <td style="vertical-align:top;">:</td>
    //                      <td style="font-weight:bold;">${vals.adhar || ''}</td>
    //                  </tr>
    //                  <tr>
    //                      <td style="vertical-align:top;">Address</td>
    //                      <td style="vertical-align:top;">:</td>
    //                      <td style="font-weight:bold;word-break:break-word;">${vals.addr || ''}</td>
    //                  </tr>
    //                  <tr>
    //                      <td style="vertical-align:top;">Cell No.</td>
    //                      <td style="vertical-align:top;">:</td>
    //                      <td style="font-weight:bold;">${vals.cell || ''}</td>
    //                  </tr>
    //              </table>
    //          </div>

    //          <!-- Signature — bottom right, clear of table -->
    //          <div style="position:absolute;bottom:3mm;right:3mm;text-align:center;z-index:10;">
    //              <img src="${signImgPath}" style="width:15mm;height:4mm;" />
    //              <div style="font-size:1.5mm;font-weight:bold">Principal</div>
    //          </div>

    //          <!-- Peach footer band -->
    //          <div style="position:absolute;bottom:0;left:0;width:100%;height:1.5mm;background:rgb(253,235,218);z-index:10;"></div>
    //      `;

    //         wrapper.appendChild(container);
    //         document.body.appendChild(wrapper);

    //         // Wait for images to load
    //         const images = container.getElementsByTagName('img');
    //         await Promise.all(Array.from(images).map(img => {
    //             if (img.complete) return Promise.resolve();
    //             return new Promise(resolve => {
    //                 img.onload = resolve;
    //                 img.onerror = resolve;
    //             });
    //         }));

    //         // scale:10 → renders at ~960dpi (10× 96dpi), ideal for 300dpi print output
    //         const canvas = await html2canvas(container, {
    //             scale: 10,
    //             useCORS: true,
    //             logging: false,
    //             backgroundColor: '#ffffff'
    //         });

    //         document.body.removeChild(wrapper);

    //         return canvas.toDataURL('image/jpeg', 0.95);
    //     } catch (err) {
    //         console.error('ID Card JPEG generation failed', err);
    //         return null;
    //     }
    // }

    // public async generateIdCardTeacher(
    //     schoolDetails: SchoolDetails,
    //     teacher: Teacher,
    //     photoURL?: string | null
    // ): Promise<string | null> {
    //     try {
    //         const logoPath = schoolDetails.logo_image_name
    //             ? `/school-logos/${schoolDetails.logo_image_name}`
    //             : '/school-logos/school_logo.png';
    //         const signImgPath = '/school-logos/principal_sign.png';

    //         const vals = {
    //             name: teacher.full_name,
    //             designation: teacher.designation || '',
    //             dob: teacher.dob || '',
    //             addr: teacher.address || '',
    //             cell: teacher.mobile_number || '',
    //         };

    //         const trustName = schoolDetails.trust_name || "Rajmata Jijau Bahu-uddeshiya Shikshan Prasarak Mandal's";
    //         const affiliation = schoolDetails.affiliation_no || '1131205';
    //         const address = schoolDetails.address || '17/2 Jawalga Village Taluka Ahmedpur, Dist Latur';
    //         const contact = schoolDetails.contact_number || '9403319931, 9404681608';
    //         const photoSrc = photoURL || '/placeholder_student.png';

    //         const wrapper = document.createElement('div');
    //         wrapper.style.cssText = `
    //          position: fixed;
    //          top: -9999px;
    //          left: -9999px;
    //          width: 0;
    //          height: 0;
    //          overflow: visible;
    //          pointer-events: none;
    //          z-index: -9999;
    //      `;

    //         const container = document.createElement('div');
    //         // Keep mm units — correct for print output
    //         container.style.cssText = `
    //          width: 54mm;
    //          height: 86mm;
    //          background-color: #ffffff;
    //          font-family: Times New Roman, serif;
    //          box-sizing: border-box;
    //          overflow: hidden;
    //          position: relative;
    //      `;

    //         container.innerHTML = `
    //          <!-- Peach header band -->
    //          <div style="position:absolute;top:0;left:0;width:100%;height:16.5mm;background:rgb(253,235,218);"></div>

    //          <!-- Trust name -->
    //          <div style="position:absolute;top:0.2mm;left:0;right:0;text-align:center;font-size:1.5mm;color:rgb(20,20,20);font-weight:bold;padding:0 1mm;line-height:1.3;z-index:10;">
    //              ${trustName}
    //          </div>

    //          <!-- Affiliation -->
    //          <div style="position:absolute;top:2.3mm;right:2mm;text-align:right;font-size:1.5mm;font-weight:bold;z-index:10;color:#333;">
    //              CBSE Affiliation No. ${affiliation}
    //          </div>

    //          <!-- School logo -->
    //          <div style="position:absolute;top:4mm;left:2mm;z-index:10;">
    //              <img src="${logoPath}" style="width:12mm;height:12mm;border-radius:50%;" />
    //          </div>

    //          <!-- School name -->
    //          <div style="position:absolute;top:4.5mm;left:14.5mm;z-index:10;display:flex;gap:1mm;">
    //              <span style="font-family:helvetica,sans-serif;font-weight:bold;font-size:6mm;color:rgb(210,45,60);">Kilbil</span>
    //              <span style="margin-top:20px;font-size:2.2mm;color:rgb(50,60,140);font-weight:bold;">NATIONAL SCHOOL</span>
    //          </div>



    //         <div style="position:absolute;top:16.5mm;left:0;width:100%;background:rgb(212,240,255);height:5mm;z-index:10;text-align:center;">
    //             <div style="margin-top:-3px;font-size:1.5mm;color:rgb(20,20,20);">${address}</div>
    //             <div style="font-size:1.5mm;color:rgb(20,20,20);">${contact}</div>
    //         </div>

    //          <!-- ID CARD label row -->
    //         <div style="position:absolute;top:23mm;left:0;width:100%;z-index:10;">
    //             <table style="width:100%;border-collapse:collapse;">
    //                 <tr>
    //                     <td style="width:40%;padding:0 0 0 1.5mm">
    //                         <div style="height:2.5mm;background:rgb(100,200,230);"></div>
    //                     </td>
    //                     <td>
    //                         <div style="margin-top:-10px;text-align:center;font-weight:bold;font-size:2mm;color:rgb(210,20,90);">ID CARD</div>
    //                     </td>
    //                     <td style="width:40%;padding:0 1.5mm 0  0;">
    //                         <div style="height:2.5mm;background:rgb(100,200,230);"></div>
    //                     </td>
    //                 </tr>
    //             </table>
    //         </div>
    //          <!-- Photo frame -->
    //          <div style="position:absolute;top:29mm;left:50%;transform:translateX(-50%);z-index:10;width:20mm;height:26mm;">
    //              <!-- Teal halo BEHIND photo -->
    //              <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:26mm;height:26mm;background:rgb(58,145,155);border-radius:50%;z-index:1;"></div>
    //              <!-- Photo frame on top -->
    //              <div style="position:absolute;top:0;left:0;width:20mm;height:26mm;background:white;border:0.1mm solid rgb(58,145,155);z-index:2;box-sizing:border-box;overflow:hidden;">
    //                  <img src="${photoSrc}" style="width:100%;height:100%;object-fit:cover;" />
    //              </div>
    //          </div>

    //          <!-- Details table — starts at 45mm, clear of photo which ends at 60mm -->
    //          <div style="position:absolute;top:55mm;left:3mm;right:3mm;z-index:10;font-size:2.3mm;color:rgb(20,20,20);line-height:1.6;">
    //              <table style="width:100%;border-collapse:collapse;font-size:1.8mm;">
    //                  <tr>
    //                      <td style="width:14mm;vertical-align:top;white-space:nowrap;">Name</td>
    //                      <td style="width:2mm;vertical-align:top;">:</td>
    //                      <td style="font-weight:bold;word-break:break-word;">${vals.name || ''}</td>
    //                  </tr>
    //                  <tr>
    //                      <td style="vertical-align:top;">Designation</td>
    //                      <td style="vertical-align:top;">:</td>
    //                      <td style="font-weight:bold;">${vals.designation || ''}</td>
    //                  </tr>
    //                  <tr>
    //                      <td style="vertical-align:top;">DOB</td>
    //                      <td style="vertical-align:top;">:</td>
    //                      <td style="font-weight:bold;">${vals.dob || ''}</td>
    //                  </tr>
    //                  <tr>
    //                      <td style="vertical-align:top;">Mobile No.</td>
    //                      <td style="vertical-align:top;">:</td>
    //                      <td style="font-weight:bold;">${vals.cell || ''}</td>
    //                  </tr>
    //                  <tr>
    //                      <td style="vertical-align:top;">Address</td>
    //                      <td style="vertical-align:top;">:</td>
    //                      <td style="font-weight:bold;word-break:break-word;">${vals.addr || ''}</td>
    //                  </tr>
    //              </table>
    //          </div>

    //          <!-- Signature — bottom right, clear of table -->
    //          <div style="position:absolute;bottom:3mm;right:3mm;text-align:center;z-index:10;">
    //              <img src="${signImgPath}" style="width:8mm;height:4mm;" />
    //              <div style="font-size:1mm;font-weight:bold">Principal</div>
    //          </div>

    //          <!-- Peach footer band -->
    //          <div style="position:absolute;bottom:0;left:0;width:100%;height:1.5mm;background:rgb(253,235,218);z-index:10;"></div>
    //      `;

    //         wrapper.appendChild(container);
    //         document.body.appendChild(wrapper);

    //         // Wait for images to load
    //         const images = container.getElementsByTagName('img');
    //         await Promise.all(Array.from(images).map(img => {
    //             if (img.complete) return Promise.resolve();
    //             return new Promise(resolve => {
    //                 img.onload = resolve;
    //                 img.onerror = resolve;
    //             });
    //         }));

    //         // scale:10 → renders at ~960dpi (10× 96dpi), ideal for 300dpi print output
    //         const canvas = await html2canvas(container, {
    //             scale: 10,
    //             useCORS: true,
    //             logging: false,
    //             backgroundColor: '#ffffff'
    //         });

    //         document.body.removeChild(wrapper);

    //         return canvas.toDataURL('image/jpeg', 0.95);
    //     } catch (err) {
    //         console.error('Teacher ID Card JPEG generation failed', err);
    //         return null;
    //     }
    // }

    /**
 * Resizes a canvas to exact target dimensions and embeds DPI metadata into the JPEG.
 * @param sourceCanvas - Canvas generated by html2canvas
 * @param targetWidth - Desired width in pixels (e.g., 650)
 * @param targetHeight - Desired height in pixels (e.g., 1010)
 * @param dpi - Dots per inch (e.g., 300)
 * @param quality - JPEG quality (0 to 1)
 * @returns Data URL of the final JPEG with correct DPI metadata
 */

    private async resizeAndSetDpi(
        sourceCanvas: HTMLCanvasElement,
        targetWidth: number,
        targetHeight: number,
        dpi: number = 300,
        quality: number = 0.95
    ): Promise<string> {
        const offscreen = document.createElement("canvas");
        offscreen.width = targetWidth;
        offscreen.height = targetHeight;
        const ctx = offscreen.getContext("2d")!;
        ctx.drawImage(sourceCanvas, 0, 0, targetWidth, targetHeight);

        const blob = await new Promise<Blob>((resolve) =>
            offscreen.toBlob((b) => resolve(b!), "image/jpeg", quality)
        );

        const buffer = await blob.arrayBuffer();
        const uint8Array = new Uint8Array(buffer);
        let binaryString = Array.from(uint8Array).map(byte => String.fromCharCode(byte)).join('');

        // Load existing EXIF
        let exifObj: any = {};
        try {
            exifObj = piexif.load(binaryString);
        } catch (e) { /* ignore */ }

        // Ensure 0th field exists and set DPI
        exifObj["0th"] = exifObj["0th"] || {};
        exifObj["0th"][piexif.ImageIFD.XResolution] = [dpi, 1];
        exifObj["0th"][piexif.ImageIFD.YResolution] = [dpi, 1];
        exifObj["0th"][piexif.ImageIFD.ResolutionUnit] = 2;

        // Remove any JFIF segment (APP0) that might contain DPI
        // We'll dump EXIF and insert, but piexif.insert will replace existing APP1.
        // To remove JFIF, we need to strip APP0 manually. Alternatively, piexif's insert may keep it.
        // A hack: after dumping, we can search and remove APP0 marker.
        const exifBytes = piexif.dump(exifObj);
        let newJpegBinary = piexif.insert(exifBytes, binaryString);

        // Manually strip JFIF segment (APP0 = 0xFF 0xE0)
        // Find first occurrence of FF E0, then skip its length.
        const newBytes = new Uint8Array(newJpegBinary.length);
        for (let i = 0; i < newJpegBinary.length; i++) newBytes[i] = newJpegBinary.charCodeAt(i);

        // Simple removal: search for FF E0, remove that segment.
        let stripped = [];
        let i = 0;
        while (i < newBytes.length) {
            if (newBytes[i] === 0xFF && newBytes[i + 1] === 0xE0) {
                // JFIF segment, skip
                const segmentLen = (newBytes[i + 2] << 8) | newBytes[i + 3];
                i += segmentLen + 2; // skip marker (2) + length bytes (2) + data
            } else {
                stripped.push(newBytes[i]);
                i++;
            }
        }
        const strippedBytes = new Uint8Array(stripped);
        const finalBlob = new Blob([strippedBytes], { type: "image/jpeg" });
        const dataUrl = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(finalBlob);
        });
        return dataUrl;
    }

    public async generateIdCardImageJpeg(
        schoolDetails: SchoolDetails,
        student: AdmissionPayload,
        photoURL?: string | null
    ): Promise<string | null> {
        try {
            const logoPath = schoolDetails.logo_image_name
                ? `/school-logos/${schoolDetails.logo_image_name}`
                : '/school-logos/school_logo.png';
            const signImgPath = '/school-logos/principal_sign.png';

            const vals = {
                name: student.full_name,
                dob: student.dob,
                adhar: student.aadhaar_number,
                addr: student.local_address || student.permanent_address || '',
                cell: [student.mobile_number_self, student.mobile_number_guardian].filter(Boolean).join(' / '),
            };

            const trustName = schoolDetails.trust_name || "Rajmata Jijau Bahu-uddeshiya Shikshan Prasarak Mandal's";
            const affiliation = schoolDetails.affiliation_no || '1131205';
            const address = schoolDetails.address || '17/2 Jawalga Village Taluka Ahmedpur, Dist Latur';
            const contact = schoolDetails.contact_number || '9403319931, 9404681608';
            const photoSrc = photoURL || '/placeholder_student.png';

            const wrapper = document.createElement('div');
            wrapper.style.cssText = `
            position: fixed;
            top: -9999px;
            left: -9999px;
            width: 0;
            height: 0;
            overflow: visible;
            pointer-events: none;
            z-index: -9999;
        `;

            const container = document.createElement('div');
            // Keep mm units — correct for print output
            container.style.cssText = `
            width: 54mm;
            height: 86mm;
            background-color: #ffffff;
            font-family: Arial, Helvetica, sans-serif;
            box-sizing: border-box;
            overflow: hidden;
            position: relative;
        `;

            container.innerHTML = `
            <!-- Peach header band -->
            <div style="position:absolute;top:0;left:0;width:100%;height:16.5mm;background:rgb(253,235,218);"></div>

            <!-- Trust name -->
            <div style="position:absolute;top:0.2mm;left:0;right:0;text-align:center;font-size:1.5mm;color:rgb(20,20,20);font-weight:bold;padding:0 1mm;line-height:1.3;z-index:10;">
                ${trustName}
            </div>

            <!-- Affiliation -->
            <div style="position:absolute;top:2.3mm;right:2mm;text-align:right;font-size:1.5mm;font-weight:bold;z-index:10;color:#333;">
                CBSE Affiliation No. ${affiliation}
            </div>

            <!-- School logo -->
            <div style="position:absolute;top:6mm;left:4.7mm;z-index:10;">
                <img src="${logoPath}" style="width:9mm;height:9mm;border-radius:50%;" />
            </div>

            <!-- School name -->
            <div style="position:absolute;top:4.5mm;left:14.5mm;z-index:10;display:flex;gap:1mm;">
                <span style="font-family:helvetica,sans-serif;font-weight:bold;font-size:6mm;color:rgb(210,45,60);">Kilbil</span>
                <span style="margin-top:20px;font-size:2.2mm;color:rgb(50,60,140);font-weight:bold;">NATIONAL SCHOOL</span>
            </div>

            <div style="position:absolute;top:16.5mm;left:0;width:100%;background:rgb(212,240,255);height:5mm;z-index:10;text-align:center;">
                <div style="margin-top:-3px;font-size:1.5mm;color:rgb(20,20,20);">${address}</div>
                <div style="font-size:1.5mm;color:rgb(20,20,20);">${contact}</div>
            </div>

            <!-- ID CARD label row -->
            <div style="position:absolute;top:23mm;left:0;width:100%;z-index:10;">
                <table style="width:100%;border-collapse:collapse;">
                    <tr>
                        <td style="width:40%;padding:0 0 0 1.5mm">
                            <div style="height:2.5mm;background:rgb(100,200,230);"></div>
                        </td>
                        <td>
                            <div style="margin-top:-10px;text-align:center;font-weight:bold;font-size:2mm;color:rgb(210,20,90);">ID CARD</div>
                        </td>
                        <td style="width:40%;padding:0 1.5mm 0  0;">
                            <div style="height:2.5mm;background:rgb(100,200,230);"></div>
                        </td>
                    </tr>
                </table>
            </div>
            <!-- Photo frame -->
            <div style="position:absolute;top:29mm;left:50%;transform:translateX(-50%);z-index:10;width:20mm;height:26mm;">
                <!-- Teal halo BEHIND photo -->
                <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:26mm;height:26mm;background:rgb(58,145,155);border-radius:50%;z-index:1;"></div>
                <!-- Photo frame on top -->
                <div style="position:absolute;top:0;left:0;width:20mm;height:26mm;background:white;border:0.1mm solid rgb(58,145,155);border-radius:2.5mm;z-index:2;box-sizing:border-box;overflow:hidden;">
                    <img src="${photoSrc}" style="width:100%;height:100%;object-fit:cover;border-radius:2.3mm;" />
                </div>
            </div>

            <!-- Details table — starts at 45mm, clear of photo which ends at 60mm -->
            <div style="position:absolute;top:55mm;left:3mm;right:3mm;z-index:10;font-size:2.3mm;color:rgb(20,20,20);line-height:1.6;">
                <table style="width:100%;border-collapse:collapse;font-size:2mm;">
                    <tr>
                        <td style="width:11mm;vertical-align:top;white-space:nowrap;font-weight:bold">Name</td>
                        <td style="width:1mm;vertical-align:top;font-weight:bold">:</td>
                        <td style="font-weight:bold;word-break:break-word;">${vals.name || ''}</td>
                    </tr>
                    <tr>
                        <td style="vertical-align:top;font-weight:bold">DOB</td>
                        <td style="vertical-align:top;font-weight:bold">:</td>
                        <td style="font-weight:bold;">${vals.dob || ''}</td>
                    </tr>
                    <tr>
                        <td style="vertical-align:top;font-weight:bold">Aadhar No</td>
                        <td style="vertical-align:top;font-weight:bold">:</td>
                        <td style="font-weight:bold;">${vals.adhar || ''}</td>
                    </tr>
                    <tr>
                        <td style="vertical-align:top;font-weight:bold">Address</td>
                        <td style="vertical-align:top;font-weight:bold">:</td>
                        <td style="font-weight:bold;word-break:break-word;">${vals.addr || ''}</td>
                    </tr>
                    <tr>
                        <td style="vertical-align:top;font-weight:bold">Cell No.</td>
                        <td style="vertical-align:top;font-weight:bold">:</td>
                        <td style="font-weight:bold;">${vals.cell || ''}</td>
                    </tr>
                </table>
            </div>

            <!-- Signature — bottom right, clear of table -->
            <div style="position:absolute;bottom:3mm;right:3mm;text-align:center;z-index:10;">
                <img src="${signImgPath}" style="width:8mm;height:4mm;display:block;margin:0 auto;" />
                <div style="font-size:1.5mm;font-weight:bold;line-height:1;margin-top:-1mm;">Principal</div>
            </div>

            <!-- Peach footer band -->
            <div style="position:absolute;bottom:0;left:0;width:100%;height:1.5mm;background:rgb(253,235,218);z-index:10;"></div>
        `;

            wrapper.appendChild(container);
            document.body.appendChild(wrapper);

            // Wait for images to load
            const images = container.getElementsByTagName('img');
            await Promise.all(Array.from(images).map(img => {
                if (img.complete) return Promise.resolve();
                return new Promise(resolve => {
                    img.onload = resolve;
                    img.onerror = resolve;
                });
            }));

            // Render at scale 4 (good enough for resizing to 300 DPI)
            const canvas = await html2canvas(container, {
                scale: 4,
                useCORS: true,
                logging: false,
                backgroundColor: '#ffffff'
            });

            document.body.removeChild(wrapper);

            // Resize to exact 650x1010 and embed 300 DPI metadata
            const finalJpeg = await this.resizeAndSetDpi(canvas, 650, 1010, 300, 0.95);
            return finalJpeg;
        } catch (err) {
            console.error('ID Card JPEG generation failed', err);
            return null;
        }
    }
    public async generateIdCardTeacher(
        schoolDetails: SchoolDetails,
        teacher: Teacher,
        photoURL?: string | null
    ): Promise<string | null> {
        try {
            const logoPath = schoolDetails.logo_image_name
                ? `/school-logos/${schoolDetails.logo_image_name}`
                : '/school-logos/school_logo.png';
            const signImgPath = '/school-logos/principal_sign.png';

            const vals = {
                name: teacher?.full_name || '',
                designation: teacher?.designation || '',
                dob: teacher?.dob || '',
                addr: teacher?.address || '',
                cell: teacher?.mobile_number || '',
            };

            const trustName = schoolDetails.trust_name || "Rajmata Jijau Bahu-uddeshiya Shikshan Prasarak Mandal's";
            const affiliation = schoolDetails.affiliation_no || '1131205';
            const address = schoolDetails.address || '17/2 Jawalga Village Taluka Ahmedpur, Dist Latur';
            const contact = schoolDetails.contact_number || '9403319931, 9404681608';
            const photoSrc = photoURL || '/placeholder_student.png';

            const wrapper = document.createElement('div');
            wrapper.style.cssText = `
            position: fixed;
            top: -9999px;
            left: -9999px;
            width: 0;
            height: 0;
            overflow: visible;
            pointer-events: none;
            z-index: -9999;
        `;

            const container = document.createElement('div');
            // Keep mm units — correct for print output
            container.style.cssText = `
            width: 54mm;
            height: 86mm;
            background-color: #ffffff;
            font-family: Arial, Helvetica, sans-serif;
            box-sizing: border-box;
            overflow: hidden;
            position: relative;
        `;

            container.innerHTML = `
            <!-- Peach header band -->
            <div style="position:absolute;top:0;left:0;width:100%;height:16.5mm;background:rgb(253,235,218);"></div>

            <!-- Trust name -->
            <div style="position:absolute;top:0.2mm;left:0;right:0;text-align:center;font-size:1.5mm;color:rgb(20,20,20);font-weight:bold;padding:0 1mm;line-height:1.3;z-index:10;">
                ${trustName}
            </div>

            <!-- Affiliation -->
            <div style="position:absolute;top:2.3mm;right:2mm;text-align:right;font-size:1.5mm;font-weight:bold;z-index:10;color:#333;">
                CBSE Affiliation No. ${affiliation}
            </div>

            <!-- School logo -->
            <div style="position:absolute;top:6mm;left:4.7mm;z-index:10;">
                <img src="${logoPath}" style="width:9mm;height:9mm;border-radius:50%;" />
            </div>

            <!-- School name -->
            <div style="position:absolute;top:4.5mm;left:14.5mm;z-index:10;display:flex;gap:1mm;">
                <span style="font-family:helvetica,sans-serif;font-weight:bold;font-size:6mm;color:rgb(210,45,60);">Kilbil</span>
                <span style="margin-top:20px;font-size:2.2mm;color:rgb(50,60,140);font-weight:bold;">NATIONAL SCHOOL</span>
            </div>

            <div style="position:absolute;top:16.5mm;left:0;width:100%;background:rgb(212,240,255);height:5mm;z-index:10;text-align:center;">
                <div style="margin-top:-3px;font-size:1.5mm;color:rgb(20,20,20);">${address}</div>
                <div style="font-size:1.5mm;color:rgb(20,20,20);">${contact}</div>
            </div>

            <!-- ID CARD label row -->
            <div style="position:absolute;top:23mm;left:0;width:100%;z-index:10;">
                <table style="width:100%;border-collapse:collapse;">
                    <tr>
                        <td style="width:40%;padding:0 0 0 1.5mm">
                            <div style="height:2.5mm;background:rgb(100,200,230);"></div>
                        </td>
                        <td>
                            <div style="margin-top:-10px;text-align:center;font-weight:bold;font-size:2mm;color:rgb(210,20,90);">ID CARD</div>
                        </td>
                        <td style="width:40%;padding:0 1.5mm 0  0;">
                            <div style="height:2.5mm;background:rgb(100,200,230);"></div>
                        </td>
                    </tr>
                </table>
            </div>
            <!-- Photo frame -->
            <div style="position:absolute;top:29mm;left:50%;transform:translateX(-50%);z-index:10;width:20mm;height:26mm;">
                <!-- Teal halo BEHIND photo -->
                <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:26mm;height:26mm;background:rgb(58,145,155);border-radius:50%;z-index:1;"></div>
                <!-- Photo frame on top -->
                <div style="position:absolute;top:0;left:0;width:20mm;height:26mm;background:white;border:0.1mm solid rgb(58,145,155);border-radius:2.5mm;z-index:2;box-sizing:border-box;overflow:hidden;">
                    <img src="${photoSrc}" style="width:100%;height:100%;object-fit:cover;border-radius:2.3mm;" />
                </div>
            </div>

            <!-- Details table — starts at 45mm, clear of photo which ends at 60mm -->
            <div style="position:absolute;top:55mm;left:3mm;right:3mm;z-index:10;font-size:2.3mm;color:rgb(20,20,20);line-height:1.6;">
                <table style="width:100%;border-collapse:collapse;font-size:2mm;">
                    <tr>
                        <td style="width:12mm;vertical-align:top;white-space:nowrap;font-weight:bold;">Name</td>
                        <td style="width:2mm;vertical-align:top;font-weight:bold;">:</td>
                        <td style="font-weight:bold;word-break:break-word;">${vals.name || ''}</td>
                    </tr>
                    <tr>
                        <td style="vertical-align:top;font-weight:bold;">Designation</td>
                        <td style="vertical-align:top;font-weight:bold;">:</td>
                        <td style="font-weight:bold;">${vals.designation || ''}</td>
                    </tr>
                    <tr>
                        <td style="vertical-align:top;font-weight:bold;">DOB</td>
                        <td style="vertical-align:top;font-weight:bold;">:</td>
                        <td style="font-weight:bold;">${vals.dob || ''}</td>
                    </tr>
                    <tr>
                        <td style="vertical-align:top;font-weight:bold;">Mobile No</td>
                        <td style="vertical-align:top;font-weight:bold;">:</td>
                        <td style="font-weight:bold;">${vals.cell || ''}</td>
                    </tr>
                    <tr>
                        <td style="vertical-align:top;font-weight:bold;">Address</td>
                        <td style="vertical-align:top;font-weight:bold;">:</td>
                        <td style="font-weight:bold;word-break:break-word;">${vals.addr || ''}</td>
                    </tr>
                </table>
            </div>

            <!-- Signature — bottom right, clear of table -->
            <div style="position:absolute;bottom:3mm;right:3mm;text-align:center;z-index:10;">
                <img src="${signImgPath}" style="width:8mm;height:4mm;display:block;margin:0 auto;" />
                <div style="font-size:1.5mm;font-weight:bold;line-height:1;margin-top:-1mm;">Principal</div>
            </div>

            <!-- Peach footer band -->
            <div style="position:absolute;bottom:0;left:0;width:100%;height:1.5mm;background:rgb(253,235,218);z-index:10;"></div>
        `;

            wrapper.appendChild(container);
            document.body.appendChild(wrapper);

            // Wait for images to load
            const images = container.getElementsByTagName('img');
            await Promise.all(Array.from(images).map(img => {
                if (img.complete) return Promise.resolve();
                return new Promise(resolve => {
                    img.onload = resolve;
                    img.onerror = resolve;
                    setTimeout(resolve, 3000);
                });
            }));

            // Render at scale 4
            const canvas = await html2canvas(container, {
                scale: 4,
                useCORS: true,
                logging: false,
                backgroundColor: '#ffffff'
            });

            document.body.removeChild(wrapper);

            // Resize to exact 650x1010 and embed 300 DPI metadata
            const finalJpeg = await this.resizeAndSetDpi(canvas, 650, 1010, 300, 0.95);
            return finalJpeg;
        } catch (err) {
            console.error('Teacher ID Card JPEG generation failed', err);
            return null;
        }
    }

    public async adminLogin(data: any): Promise<{ token: string; schoolId: string; expiresIn: string }> {
        return await apiService.post2<any, any>(`${this.endpoint}/school/admin/sign-in`, data);
    }

    // ──────────────────────── SUPER ADMIN METHODS ────────────────────────

    public async superAdminLogin(data: { email: string; password: string }): Promise<{ token: string }> {
        return await apiService.post2<{ email: string; password: string }, { token: string }>(`${this.superAdminEndpoint}/sign-in`, data);
    }

    public async getSuperAdminStats(): Promise<DashboardStats> {
        return await apiService.get<DashboardStats>(`${this.superAdminEndpoint}/dashboard/stats`);
    }

    public async getAllSchools(): Promise<SchoolWithCounts[]> {
        return await apiService.get<SchoolWithCounts[]>(`${this.superAdminEndpoint}/schools`);
    }

    public async getSchoolById(schoolId: string): Promise<SchoolDetails & { studentCount: number; adminCount: number; templateCount: number }> {
        return await apiService.get<SchoolDetails & { studentCount: number; adminCount: number; templateCount: number }>(`${this.superAdminEndpoint}/schools/${schoolId}`);
    }

    public async createSchool(data: Partial<SchoolDetails>): Promise<SchoolDetails> {
        return await apiService.post2<Partial<SchoolDetails>, SchoolDetails>(`${this.superAdminEndpoint}/schools`, data);
    }

    public async updateSchool(schoolId: string, data: Partial<SchoolDetails>): Promise<SchoolDetails> {
        return await apiService.put2<Partial<SchoolDetails>, SchoolDetails>(`${this.superAdminEndpoint}/schools/${schoolId}`, data);
    }

    public async updateSchoolDetails(schoolId: string, data: Partial<SchoolDetails>): Promise<any> {
        return await apiService.put2<Partial<SchoolDetails>, any>(`${this.endpoint}/school/admin/settings`, data);
    }

    public async deleteSchool(schoolId: string): Promise<void> {
        return await apiService.delete(`${this.superAdminEndpoint}/schools/${schoolId}`);
    }

    public async getSchoolAdmins(schoolId: string): Promise<SchoolAdmin[]> {
        return await apiService.get<SchoolAdmin[]>(`${this.superAdminEndpoint}/schools/${schoolId}/admins`);
    }

    public async createSchoolAdmin(schoolId: string, data: { name: string; email: string; password?: string }): Promise<SchoolAdmin> {
        return await apiService.post2<{ name: string; email: string; password?: string }, SchoolAdmin>(`${this.superAdminEndpoint}/schools/${schoolId}/admins`, data);
    }

    public async deleteSchoolAdmin(schoolId: string, adminId: string): Promise<void> {
        return await apiService.delete(`${this.superAdminEndpoint}/schools/${schoolId}/admins/${adminId}`);
    }

    public async getSchoolStudentsWithPagination(schoolId: string, page = 1, limit = 50, search = ''): Promise<{ students: AdmissionPayload[]; total: number; page: number; totalPages: number }> {
        return await apiService.get<{ students: AdmissionPayload[]; total: number; page: number; totalPages: number }>(
            `${this.superAdminEndpoint}/schools/${schoolId}/students`,
            { page, limit, search }
        );
    }

    public async getRecentAdmissions(): Promise<AdmissionPayload[]> {
        return await apiService.get<AdmissionPayload[]>(`${this.superAdminEndpoint}/recent-admissions`);
    }

    public async getSchoolTemplates(schoolId: string): Promise<CertificateTemplate[]> {
        return await apiService.get<CertificateTemplate[]>(`${this.superAdminEndpoint}/schools/${schoolId}/templates`);
    }

    public async createTemplate(schoolId: string, data: any): Promise<CertificateTemplate> {
        return await apiService.post2<any, CertificateTemplate>(`${this.superAdminEndpoint}/schools/${schoolId}/templates`, data);
    }

    public async updateTemplate(templateId: string, data: any): Promise<CertificateTemplate> {
        return await apiService.put2<any, CertificateTemplate>(`${this.superAdminEndpoint}/templates/${templateId}`, data);
    }

    public async deleteTemplate(templateId: string): Promise<void> {
        return await apiService.delete(`${this.superAdminEndpoint}/templates/${templateId}`);
    }

    public async addTemplateField(templateId: string, data: any): Promise<CertificateField> {
        return await apiService.post2<any, CertificateField>(`${this.superAdminEndpoint}/templates/${templateId}/fields`, data);
    }

    public async updateTemplateField(templateId: string, fieldId: string, data: any): Promise<CertificateField> {
        return await apiService.put2<any, CertificateField>(`${this.superAdminEndpoint}/templates/${templateId}/fields/${fieldId}`, data);
    }

    public async deleteTemplateField(templateId: string, fieldId: string): Promise<void> {
        return await apiService.delete(`${this.superAdminEndpoint}/templates/${templateId}/fields/${fieldId}`);
    }

    // ─────────────────────────────────────────────────────────────────────

    public async getSchoolStudents(): Promise<AdmissionPayload[]> {
        return await apiService.get<AdmissionPayload[]>(`${this.endpoint}/school/admin/students`);
    }

    public async updateStudentInstitutionalDetails(numeric_id: string, data: Partial<AdmissionPayload>): Promise<any> {
        return await apiService.put2<Partial<AdmissionPayload>, any>(`${this.endpoint}/school/admin/students/${numeric_id}`, data);
    }

    public async getStudentDocumentStats(studentId: string): Promise<Record<string, { count: number; latest_serial: number; next_serial?: number }>> {
        return await apiService.get<Record<string, { count: number; latest_serial: number; next_serial?: number }>>(`${this.endpoint}/school/admin/students/${studentId}/documents/stats`);
    }

    public async logDocumentGeneration(studentId: string, documentType: string): Promise<{ message: string; serial_number: number }> {
        return await apiService.post2<{ documentType: string }, { message: string; serial_number: number }>(`${this.endpoint}/school/admin/students/${studentId}/documents/generate-log`, { documentType });
    }

    public async getBonafideCertificate(numeric_id: string): Promise<string> {
        const response = await apiService.getBlob(`${this.endpoint}/school/admin/students/${numeric_id}/bonafide`);
        return URL.createObjectURL(response);
    }

    public async getLeavingCertificate(numeric_id: string): Promise<string> {
        const response = await apiService.getBlob(`${this.endpoint}/school/admin/students/${numeric_id}/leaving`);
        return URL.createObjectURL(response);
    }

    public async bulkUploadStudents(file: File): Promise<any> {
        const formData = new FormData();
        formData.append('file', file);
        return await apiService.post2<FormData, any>(`${this.endpoint}/school/admin/bulk-upload`, formData);
    }

    public async getTeachers(): Promise<Teacher[]> {
        return await apiService.get<Teacher[]>(`${this.teacherEndpoint}/teachers`);
    }

    public async addTeacher(data: Partial<Teacher>): Promise<Teacher> {
        return await apiService.post2<Partial<Teacher>, Teacher>(`${this.teacherEndpoint}/teachers`, data);
    }

    public async updateTeacher(id: string, data: Partial<Teacher>): Promise<Teacher> {
        return await apiService.put2<Partial<Teacher>, Teacher>(`${this.teacherEndpoint}/teachers/${id}`, data);
    }

    public async deleteTeacher(id: string): Promise<any> {
        return await apiService.delete(`${this.teacherEndpoint}/teachers/${id}`);
    }

    public generateSampleXlsx(isBilingual: boolean = false): void {
        const headers = [
            'Full Name', 'Aadhaar Number', 'DOB', 'Gender', 'Father Name', 'Mother Name',
            'Mobile Number', 'Guardian Number', 'Permanent Address', 'Local Address',
            'Pincode', 'Religion', 'Caste', 'Category', 'Desired Standard',
            'Current Standard', 'Current Division', 'Roll Number', 'GRN',
            'Admission Date', 'Student UID', 'APAAR ID', 'PEN Number',
            'Blood Group', 'Mother Tongue', 'Disability', 'Disability Type',
            'Email', 'Birth Place', 'Admission Type', 'First Admitted Class',
            'Fees Structure', 'Student ID', 'Board Registration No',
            'Last Attended School', 'Last School Grade', 'State', 'Nationality'
        ];

        const bilingualHeaders = [
            'Full Name (Marathi)', 'Permanent Address (Marathi)', 'Local Address (Marathi)',
            'Mother Name (Marathi)', 'Father Name (Marathi)', 'Birth Place (Marathi)',
            'Caste (Marathi)', 'Religion (Marathi)', 'Mother Tongue (Marathi)',
            'Last Attended School (Marathi)', 'Parent Occupation (Marathi)', 'DOB in Words (Marathi)'
        ];

        if (isBilingual) {
            headers.push(...bilingualHeaders);
        }

        const sampleRecord: any = {
            'Full Name': 'John Doe',
            'Aadhaar Number': '123456789012',
            'DOB': '01/01/2015',
            'Gender': 'Male',
            'Father Name': 'Richard Doe',
            'Mother Name': 'Jane Doe',
            'Mobile Number': '9876543210',
            'Guardian Number': '9876543211',
            'Permanent Address': '123, Main St, Mumbai',
            'Local Address': '123, Main St, Mumbai',
            'Pincode': '400001',
            'Religion': 'Hindu',
            'Caste': 'Open',
            'Category': 'General',
            'Desired Standard': '1st Standard',
            'Current Standard': '1st Standard',
            'Current Division': 'A',
            'Roll Number': '101',
            'GRN': 'GRN12345',
            'Admission Date': '22/03/2026',
            'Student UID': 'STU001',
            'APAAR ID': 'AP12345678',
            'PEN Number': 'PEN987654',
            'Blood Group': 'O+',
            'Mother Tongue': 'Marathi',
            'Disability': 'No',
            'Disability Type': '',
            'Email': 'john.doe@example.com',
            'Birth Place': 'Mumbai',
            'Admission Type': 'Regular',
            'First Admitted Class': 'Nursery',
            'Fees Structure': 'Standard',
            'Student ID': 'ID999',
            'Board Registration No': 'BRN112233',
            'Last Attended School': 'Little Hearts School',
            'Last School Grade': 'Nursery',
            'State': 'Maharashtra',
            'Nationality': 'Indian'
        };

        if (isBilingual) {
            sampleRecord['Full Name (Marathi)'] = 'जॉन डोई';
            sampleRecord['Permanent Address (Marathi)'] = '१२३, मेन स्ट्रीट, मुंबई';
            sampleRecord['Local Address (Marathi)'] = '१२३, मेन स्ट्रीट, मुंबई';
            sampleRecord['Mother Name (Marathi)'] = 'जेन डोई';
            sampleRecord['Father Name (Marathi)'] = 'रिचर्ड डोई';
            sampleRecord['Birth Place (Marathi)'] = 'मुंबई';
            sampleRecord['Caste (Marathi)'] = 'खुला';
            sampleRecord['Religion (Marathi)'] = 'हिंदू';
            sampleRecord['Mother Tongue (Marathi)'] = 'मराठी';
            sampleRecord['Last Attended School (Marathi)'] = 'लिटल हार्ट्स स्कूल';
            sampleRecord['Parent Occupation (Marathi)'] = 'व्यवसाय';
            sampleRecord['DOB in Words (Marathi)'] = 'एक जानेवारी दोन हजार पंधरा';
        }

        const data = [sampleRecord];

        const worksheet = XLSX.utils.json_to_sheet(data, { header: headers });
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Students');
        XLSX.writeFile(workbook, 'student_admission_sample.xlsx');
    }

    public exportAllStudentsExcel(students: AdmissionPayload[], isBilingual: boolean = false): void {
        const headers = [
            'Full Name', 'Aadhaar Number', 'DOB', 'Gender', 'Father Name', 'Mother Name',
            'Mobile Number', 'Guardian Number', 'Permanent Address', 'Local Address',
            'Pincode', 'Religion', 'Caste', 'Category', 'Desired Standard',
            'Current Standard', 'Current Division', 'Roll Number', 'GRN',
            'Admission Date', 'Student UID', 'APAAR ID', 'PEN Number',
            'Blood Group', 'Mother Tongue', 'Disability', 'Disability Type',
            'Email', 'Birth Place', 'Admission Type', 'First Admitted Class',
            'Fees Structure', 'Student ID', 'Board Registration No',
            'Last Attended School', 'Last School Grade', 'State', 'Nationality'
        ];

        const bilingualHeaders = [
            'Full Name (Marathi)', 'Permanent Address (Marathi)', 'Local Address (Marathi)',
            'Mother Name (Marathi)', 'Father Name (Marathi)', 'Birth Place (Marathi)',
            'Caste (Marathi)', 'Religion (Marathi)', 'Mother Tongue (Marathi)',
            'Last Attended School (Marathi)', 'Parent Occupation (Marathi)', 'DOB in Words (Marathi)'
        ];

        if (isBilingual) {
            headers.push(...bilingualHeaders);
        }

        const data = students.map((student: any) => {
            const mappedStudent: any = {
                'Full Name': student.full_name || '',
                'Aadhaar Number': student.aadhaar_number || '',
                'DOB': student.dob || '',
                'Gender': student.gender || '',
                'Father Name': student.fathers_name || '',
                'Mother Name': student.mothers_name || '',
                'Mobile Number': student.mobile_number_self || '',
                'Guardian Number': student.mobile_number_guardian || '',
                'Permanent Address': student.permanent_address || '',
                'Local Address': student.local_address || '',
                'Pincode': student.pincode || '',
                'Religion': student.religion || '',
                'Caste': student.caste || '',
                'Category': student.category || '',
                'Desired Standard': student.grade_admission_desired || '',
                'Current Standard': student.current_standard || '',
                'Current Division': student.current_division || '',
                'Roll Number': student.current_roll_number || '',
                'GRN': student.grn || '',
                'Admission Date': student.admission_date || '',
                'Student UID': student.student_uid || '',
                'APAAR ID': student.apar_id || '',
                'PEN Number': student.pen_number || '',
                'Blood Group': student.blood_group || '',
                'Mother Tongue': student.mother_tongue || '',
                'Disability': student.disability || '',
                'Disability Type': student.disability_type || '',
                'Email': student.email_id || '',
                'Birth Place': student.birth_place || '',
                'Admission Type': student.admission_type || '',
                'First Admitted Class': student.first_admitted_into || '',
                'Fees Structure': student.fees_structure || '',
                'Student ID': student.student_id || '',
                'Board Registration No': student.board_registration_no || '',
                'Last Attended School': student.last_attended_school || '',
                'Last School Grade': student.last_school_grade || '',
                'State': student.state || '',
                'Nationality': student.nationality || ''
            };

            if (isBilingual && student.lingual_details) {
                mappedStudent['Full Name (Marathi)'] = student.lingual_details.full_name_marathi || '';
                mappedStudent['Permanent Address (Marathi)'] = student.lingual_details.permanent_address_marathi || '';
                mappedStudent['Local Address (Marathi)'] = student.lingual_details.local_address_marathi || '';
                mappedStudent['Mother Name (Marathi)'] = student.lingual_details.mothers_name_marathi || '';
                mappedStudent['Father Name (Marathi)'] = student.lingual_details.fathers_name_marathi || '';
                mappedStudent['Birth Place (Marathi)'] = student.lingual_details.birth_place_marathi || '';
                mappedStudent['Caste (Marathi)'] = student.lingual_details.caste_marathi || '';
                mappedStudent['Religion (Marathi)'] = student.lingual_details.religion_marathi || '';
                mappedStudent['Mother Tongue (Marathi)'] = student.lingual_details.mother_tongue_marathi || '';
                mappedStudent['Last Attended School (Marathi)'] = student.lingual_details.last_attended_school_marathi || '';
                mappedStudent['Parent Occupation (Marathi)'] = student.lingual_details.parent_occupation_marathi || '';
                mappedStudent['DOB in Words (Marathi)'] = student.lingual_details.dob_words_marathi || '';
            }

            return mappedStudent;
        });

        const worksheet = XLSX.utils.json_to_sheet(data, { header: headers });
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Students');

        const today = new Date();
        const dd = String(today.getDate()).padStart(2, '0');
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const yyyy = today.getFullYear();
        const dateStr = `${dd}_${mm}_${yyyy}`;

        // Write as array buffer and create Blob manually to preserve UTF-8 (Marathi/Devanagari) characters
        const wbOut = XLSX.write(workbook, { bookType: 'xlsx', type: 'array', bookSST: true });
        const blob = new Blob([wbOut], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${dateStr}_student_data.xlsx`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    public async generateBonafideCertificatePdf(
        schoolDetails: SchoolDetails,
        formData: AdmissionPayload,
        serialNumber?: number
    ): Promise<string | null> {
        try {
            const pdf = new jsPDF('p', 'mm', 'a4');
            const PW = 210;
            const PH = 297;
            const M = 15;                   // Standard margin
            const CW = PW - M * 2;          // content width
            let y = 6;

            const val = (v?: string) => (v?.trim() ?? '');

            // ── Colour Palette (replicated from generateAdmissionPdf) ─────
            const headerBlue: [number, number, number] = [46, 49, 146];
            const headerRed: [number, number, number] = [237, 28, 36];
            const white: [number, number, number] = [255, 255, 255];
            const black: [number, number, number] = [0, 0, 0];
            const grey: [number, number, number] = [100, 100, 100];

            const sf = (c: [number, number, number]) => pdf.setFillColor(...c);
            const sd = (c: [number, number, number]) => pdf.setDrawColor(...c);
            const sc = (c: [number, number, number]) => pdf.setTextColor(...c);

            // ── 1. Header (Identical to Admission Form) ───────────────────
            y = 5;
            pdf.setFontSize(12); pdf.setFont('Times', 'bold'); sc(black);
            const trustName = schoolDetails.trust_name ?? "Rajmata Jijau Bahu-uddeshiya Shikshan Prasarak Mandal's";
            pdf.text(trustName, PW / 2, y, { align: 'center' });
            y += 7;

            sc(black); pdf.setFont('Times', 'bold');
            pdf.setFontSize(12);
            const affNo = schoolDetails.affiliation_no ?? '1131205';
            pdf.text(`CBSE Affiliation No. ${affNo}`, M, y);

            pdf.setFontSize(12);
            pdf.setFont('Times', 'bold');
            pdf.text(`Reg.No. F/15284/Ltr`, PW - M, y - 2, { align: 'right' });
            y += 1;
            pdf.setFontSize(12);
            pdf.setFont('Times', 'bold');
            pdf.text(`School Code : 31192`, PW - M, y + 2, { align: 'right' });
            y += 3;

            const logoPath = schoolDetails.logo_image_name
                ? `/school-logos/${schoolDetails.logo_image_name}`
                : '/school-logos/school_logo.png';
            const logo = await this.loadImage(logoPath);
            if (logo) {
                pdf.addImage(logo, 'PNG', M - 2, y, 22, 22);
            }

            const kilbil = "Kilbil";
            let kX = M + 23;
            pdf.setFontSize(48); pdf.setFont('helvetica', 'bold');
            for (let i = 0; i < kilbil.length; i++) {
                sc(kilbil[i].toLowerCase() === 'i' ? headerRed : headerBlue);
                pdf.text(kilbil[i], kX, y + 16);
                kX += pdf.getTextWidth(kilbil[i]);
            }
            sc(headerBlue); pdf.setFontSize(36);
            pdf.text(" NATIONAL SCHOOL", kX, y + 16);
            y += 21;

            pdf.setFontSize(12); pdf.setFont('Times', 'bold'); sc(black);
            const addressText = "S.N.17/2 Jawalga, Tq.Ahmedpur Dist. Latur Cell. 9403319931, 9404681608";
            pdf.text(addressText, PW / 2, y + 2, { align: 'center' });
            y += 6;

            sd(headerRed);
            pdf.setLineWidth(1.2);
            pdf.line(M - 3, y, PW - M + 3, y);
            y += 8;

            // ── 2. Certificate Metadata ────────────────────────────────────
            pdf.setFontSize(11);
            pdf.setFont('Times', 'bold');
            sc(black);
            // if (serialNumber) {
            //     pdf.text(`Serial No.- ${serialNumber}`, M, y - 5);
            // }
            pdf.text(`Ref. No.- ${formData.grn || '_______'}`, M, y);
            y += 6;
            pdf.text(`Date : ${new Date().toLocaleDateString('en-GB')}`, M, y);
            y += 14;

            pdf.text('Principal', PW - M - 14, y - 20, { align: 'center' });
            y += 5;
            pdf.setFontSize(14);
            pdf.text('Santosh Patil', PW - M - 12, y - 20, { align: 'center' });
            y += 5;
            pdf.setFontSize(12);
            pdf.text('(M.A.,B.Ed.,DSM)', PW - M - 12, y - 20, { align: 'center' });
            y += 5;
            pdf.text('Cell : 94033 19931', PW - M - 12, y - 20, { align: 'center' });

            // ── 3. Title ───────────────────────────────────────────────────
            pdf.setFontSize(18);
            pdf.setFont('Times', 'bold');
            sc(black);
            const title = "BONAFIDE CERTIFICATE";
            const tw = pdf.getTextWidth(title);
            pdf.text(title, PW / 2, y, { align: 'center' });
            pdf.setLineWidth(0.5);
            pdf.line(PW / 2 - tw / 2, y + 1.5, PW / 2 + tw / 2, y + 1.5);
            y += 22;

            // ── 4. Content Body ────────────────────────────────────────────
            pdf.setFontSize(15);
            pdf.setFont('Times', 'normal');
            sc(black);
            const lineH = 10;
            const schoolName = schoolDetails.name || 'Kilbil National School';

            const segments = [
                { text: "This is to certify that Mr / Miss ", bold: false },
                { text: val(formData.full_name), bold: true },
                { text: " is / was Bonafide Student of ", bold: false },
                { text: schoolName, bold: true },
                { text: " Studying in std. ", bold: false },
                { text: this.toRoman(val(formData.current_standard)), bold: true },
                { text: " for the Academic Year ", bold: false },
                { text: ` ${val(formData.academic_year) || '2026-27'} `, bold: true },
                { text: ". His / her Religion - Caste ", bold: false },
                { text: val(formData.religion || '_________') + ' - ' + val(formData.caste || '_________'), bold: true },
                { text: " According to our G.R. No. ", bold: false },
                { text: val(formData.grn || '_________'), bold: true },
                { text: " date of birth is ", bold: false },
                { text: val(formData.dob), bold: true },
                { text: " (In Words) ", bold: false },
                { text: this.convertDateToWords(val(formData.dob)), bold: false },
                { text: ".", bold: false }
            ];

            y = this.drawWrappedRichText(pdf, segments, M, y, CW, lineH);
            y += 15;

            const closing = "He / She / is / was regular in attendance. To the best of my knowledge he/she bears a good moral character.";
            const closingLines = pdf.splitTextToSize(closing, CW);
            pdf.setFont('Times', 'normal');
            pdf.text(closingLines, M, y, { align: 'justify', maxWidth: CW });
            y += 30;

            // ── 5. Stamp and Footer ────────────────────────────────────────
            // Stamp box
            sd(black); pdf.setLineWidth(0.3);
            pdf.roundedRect(M + 50, y - 5, 25, 25, 4, 4, 'D');

            pdf.setFontSize(12); pdf.setFont('Times', 'bold');
            //pdf.text(`Date- ${new Date().toLocaleDateString('en-GB')}`, M, y + 15);

            pdf.text('Principal', PW - M - 25, y + 15, { align: 'right' });
            y += 20;

            // Footer Box
            const footH = 10;
            const footY = y + 75;
            sd(black); pdf.setLineWidth(0.5);
            pdf.rect(M, footY - footH, CW, footH, 'D');

            pdf.setFontSize(10);
            pdf.setFont('Times', 'bold');
            const email = `Email: ${schoolDetails.other_details?.includes('@') ? schoolDetails.other_details : 'kilbil2006@gmail.com'}`;
            const contact = `Contact:- 9403319931, 9404681608`;
            const url = `URL:kilbilnationalschool.org.in`;

            pdf.text(email, M + 1, footY - 4);
            pdf.text(contact, M + 70, footY - 4);
            pdf.text(url, M + 130, footY - 4);

            const blob = pdf.output('blob');
            return URL.createObjectURL(blob);
        } catch (err) {
            console.error('Bonafide PDF generation failed', err);
            return null;
        }
    }

    public async generateAttendanceCertificatePdf(
        schoolDetails: SchoolDetails,
        formData: AdmissionPayload,
        attendancePercentage?: string
    ): Promise<string | null> {
        try {
            const pdf = new jsPDF('p', 'mm', 'a4');
            const PW = 210;
            const PH = 297;
            const M = 15;                   // Standard margin
            const CW = PW - M * 2;          // content width
            let y = 6;

            const val = (v?: string) => (v?.trim() ?? '');

            // ── Colour Palette (replicated from generateAdmissionPdf) ─────
            const headerBlue: [number, number, number] = [46, 49, 146];
            const headerRed: [number, number, number] = [237, 28, 36];
            const black: [number, number, number] = [0, 0, 0];

            const sf = (c: [number, number, number]) => pdf.setFillColor(...c);
            const sd = (c: [number, number, number]) => pdf.setDrawColor(...c);
            const sc = (c: [number, number, number]) => pdf.setTextColor(...c);

            // ── 1. Header (Identical to Admission Form) ───────────────────
            y = 5;
            pdf.setFontSize(12);
            pdf.setFont('Times', 'bold');
            sc(black);
            const trustName = schoolDetails.trust_name ?? "Rajmata Jijau Bahu-uddeshiya Shikshan Prasarak Mandal's";
            pdf.text(trustName, PW / 2, y, { align: 'center' });
            y += 7;

            sc(black);
            pdf.setFont('Times', 'bold');
            pdf.setFontSize(12);
            const affNo = schoolDetails.affiliation_no ?? '1131205';
            pdf.text(`CBSE Affiliation No. ${affNo}`, M, y);

            pdf.setFontSize(12);
            pdf.setFont('Times', 'bold');
            pdf.text(`Reg.No. F/15284/Ltr`, PW - M, y - 2, { align: 'right' });
            y += 1;
            pdf.setFontSize(12);
            pdf.text(`School Code : 31192`, PW - M, y + 2, { align: 'right' });
            y += 3;

            const logoPath = schoolDetails.logo_image_name
                ? `/school-logos/${schoolDetails.logo_image_name}`
                : '/school-logos/school_logo.png';
            const logo = await this.loadImage(logoPath);
            if (logo) {
                pdf.addImage(logo, 'PNG', M - 2, y, 22, 22);
            }

            const kilbil = "Kilbil";
            let kX = M + 23;
            pdf.setFontSize(48); pdf.setFont('helvetica', 'bold');
            for (let i = 0; i < kilbil.length; i++) {
                sc(kilbil[i].toLowerCase() === 'i' ? headerRed : headerBlue);
                pdf.text(kilbil[i], kX, y + 16);
                kX += pdf.getTextWidth(kilbil[i]);
            }
            sc(headerBlue); pdf.setFontSize(36);
            pdf.text(" NATIONAL SCHOOL", kX, y + 16);
            y += 21;

            pdf.setFontSize(12); pdf.setFont('Times', 'bold'); sc(black);
            const addressText = "S.N.17/2 Jawalga, Tq.Ahmedpur Dist. Latur Cell. 9403319931, 9404681608";
            pdf.text(addressText, PW / 2, y + 2, { align: 'center' });
            y += 6;

            sd(headerRed); pdf.setLineWidth(1.2);
            pdf.line(M - 3, y, PW - M + 3, y);
            y += 20;

            //pdf.setFontSize(12);
            //pdf.setFont('Times', 'bold');
            //pdf.text('Principal', PW - M - 22, y, { align: 'right' });
            //y += 5;
            //pdf.setFontSize(14);
            //pdf.text('Santosh Patil', PW - M - 17, y, { align: 'right' });
            //y += 5;
            //pdf.setFontSize(12);
            //pdf.text('(M.A.,B.Ed.,DSM)', PW - M - 14, y, { align: 'right' });
            //y += 5;
            //pdf.text('Cell : 94033 19931', PW - M - 14, y, { align: 'right' });
            //y += 10;


            // ── 2. Title ───────────────────────────────────────────────────
            pdf.setFontSize(18);
            pdf.setFont('Times', 'bold');
            sc(black);
            const title = "Attendance Certificate";
            const tw = pdf.getTextWidth(title);
            pdf.text(title, PW / 2, y, { align: 'center' });
            pdf.setLineWidth(0.5);
            pdf.line(PW / 2 - tw / 2, y + 1.5, PW / 2 + tw / 2, y + 1.5);
            y += 25;

            // ── 3. Content Body ────────────────────────────────────────────
            pdf.setFontSize(15);
            pdf.setFont('Times', 'normal'); sc(black);
            const lineH = 10;
            const schoolName = schoolDetails.name || 'Kilbil National School';

            const segments = [
                { text: "This is to certify that Mr./Miss ", bold: false },
                { text: val(formData.full_name), bold: true },
                { text: " is studying in the academic year ", bold: false },
                { text: ` ${val(formData.academic_year) || '2026-27'} `, bold: true },
                { text: "at", bold: false },
                { text: " " + schoolName + ", Jawalga, Tq. Ahmedpur, Dist: Latur.", bold: true },
                { text: " in class ", bold: false },
                { text: this.toRoman(val(formData.current_standard)), bold: true },
                { text: " From school starting his/her attendance is ", bold: false },
                { text: (attendancePercentage || '____') + " percent", bold: true },
                { text: ".", bold: false }
            ];

            y = this.drawWrappedRichText(pdf, segments, M, y, CW, lineH);
            y += 15;

            pdf.setFont('Times', 'normal');
            pdf.text("This certificate is hereby issued accordingly.", M, y);
            y += 40;

            // ── 4. Footer ──────────────────────────────────────────────────
            pdf.setFontSize(14); pdf.setFont('Times', 'bold');
            pdf.text(`Date- ${new Date().toLocaleDateString('en-GB')}`, M, y);
            pdf.text('Principal', PW - M - 25, y, { align: 'right' });

            const blob = pdf.output('blob');
            return URL.createObjectURL(blob);
        } catch (err) {
            console.error('Attendance PDF generation failed', err);
            return null;
        }
    }


    public async generateGeneralRegisterPdf(
        schoolDetails: SchoolDetails,
        formData: AdmissionPayload
    ): Promise<string | null> {
        try {
            const pdf = new jsPDF('p', 'mm', 'a4');
            const PW = 210;
            const M = 12;                   // Standard margin
            const CW = PW - M * 2;          // content width
            let y = 6;

            const val = (v?: string) => (v?.trim() ?? '-');

            const headerBlue: [number, number, number] = [46, 49, 146];
            const headerRed: [number, number, number] = [237, 28, 36];
            const black: [number, number, number] = [0, 0, 0];

            const sc = (c: [number, number, number]) => pdf.setTextColor(...c);
            const sd = (c: [number, number, number]) => pdf.setDrawColor(...c);

            // ── 1. Header (EXACTLY same as Admission Form) ───────────────────
            y = 5;
            // Trust Name
            pdf.setFontSize(12);
            pdf.setFont('Times', 'bold');
            sc(black);
            const trustName = schoolDetails.trust_name ?? "Rajmata Jijau Bahu-uddeshiya Shikshan Prasarak Mandal's";
            pdf.text(trustName, PW / 2, y, { align: 'center' });
            y += 7;

            // Affiliation and School Code
            sc(black);
            pdf.setFont('Times', 'bold');
            pdf.setFontSize(12);
            const affNo = schoolDetails.affiliation_no ?? '1131205';
            pdf.text(`CBSE Affiliation No. ${affNo}`, 8, y); // Use M=8 like Admission Form

            pdf.setFontSize(12);
            pdf.setFont('Times', 'bold');
            pdf.text(`Reg.No. F/15284/Ltr`, PW - 8, y - 2, { align: 'right' });
            y += 1;
            pdf.setFontSize(12);
            pdf.text(`School Code : 31192`, PW - 8, y + 2, { align: 'right' });
            y += 3;

            // Logo and School Name
            const logoPath = schoolDetails.logo_image_name
                ? `/school-logos/${schoolDetails.logo_image_name}`
                : '/school-logos/school_logo.png';

            const logo = await this.loadImage(logoPath);
            if (logo) {
                pdf.addImage(logo, 'PNG', 8 - 2, y, 22, 22);
            }

            // "Kilbil" with alternating colors
            const kilbil = "Kilbil";
            let kX = 8 + 23;
            pdf.setFontSize(48); pdf.setFont('helvetica', 'bold');
            for (let i = 0; i < kilbil.length; i++) {
                sc(kilbil[i].toLowerCase() === 'i' ? headerRed : headerBlue);
                pdf.text(kilbil[i], kX, y + 16);
                kX += pdf.getTextWidth(kilbil[i]);
            }

            // " NATIONAL SCHOOL" in Blue
            sc(headerBlue); pdf.setFontSize(36);
            pdf.text(" NATIONAL SCHOOL", kX, y + 16);
            y += 21;

            // Address Line
            pdf.setFontSize(12); pdf.setFont('Times', 'bold'); sc(black);
            const addressText = "S.N.17/2 Jawalga, Tq.Ahmedpur Dist. Latur Cell. 9403319931, 9404681608";
            pdf.text(addressText, PW / 2, y + 2, { align: 'center' });
            y += 6;

            // Black Horizontal Line
            sd(headerRed); pdf.setLineWidth(1.2);
            pdf.line(8 - 3, y, PW - 8 + 3, y);
            y += 10;

            // Form Title (Increased Font Size)
            pdf.setFontSize(18); pdf.setFont('Times', 'bold'); sc(black);
            const regTitle = "Student Registration Form as per General Register";
            pdf.text(regTitle, PW / 2, y, { align: 'center' });
            y += 6;

            // ── 2. Table Section ──
            const rows = [
                ['1', 'General Register No.', val(formData.grn)],
                ['2', 'Name of Student', val(formData.full_name)],
                ['3', 'Mother\'s Name', val(formData.mothers_name)],
                ['4', 'Father\'s Name', val(formData.fathers_name)],
                ['5', 'Caste', `${val(formData.religion)} - ${val(formData.caste)}`],
                ['6', 'Mothertongue', val(formData.mother_tongue)],
                ['7', 'Date of Birth', val(formData.dob)],
                ['8', 'DOB in word', this.convertDateToWords(val(formData.dob))],
                ['9', 'Place of Birth', val(formData.birth_place)],
                ['10', 'Date of Admission', val(formData.admission_date)],
                ['11', 'Class at the Time of Admission', this.toRoman(val(formData.first_admitted_into))],
                ['12', 'Previous School Name', val(formData.last_attended_school)],
                ['13', 'Grade', this.toRoman(val(formData.current_standard))],
                ['14', 'Class at the Time of Departure', this.toRoman(val(formData.class_at_departure))],
                ['15', 'Issue Date', val(formData.issue_date)],
                ['16', 'Reason of leaving School', val(formData.reason_for_leaving)],
                ['17', 'Remark', val(formData.remark)]
            ];

            const col1W = 15;
            const col2W = 66;
            const col3W = CW - col1W - col2W;
            const rowH = 12;

            // Set colors to black for the table
            sd(black); sc(black);
            pdf.setLineWidth(0.4);
            rows.forEach((row, i) => {
                pdf.rect(M, y, CW, rowH);
                pdf.line(M + col1W, y, M + col1W, y + rowH);
                pdf.line(M + col1W + col2W, y, M + col1W + col2W, y + rowH);

                pdf.setFontSize(12);
                pdf.setFont('Times', 'bold');
                pdf.text(row[0], M + col1W / 2, y + 6, { align: 'center' });
                pdf.text(row[1], M + col1W + 4, y + 6);

                pdf.setFont('Times', 'normal');
                const valText = row[2];
                const valLines = pdf.splitTextToSize(valText, col3W - 8);
                pdf.text(valLines, M + col1W + col2W + col3W / 2, y + 6, { align: 'center' });

                y += rowH;
            });

            // ── 3. Footer ──
            y += 16;
            pdf.setFontSize(12);
            pdf.setFont('Times', 'bold');
            const iDate = new Date().toLocaleDateString('en-GB');
            pdf.text(`Date - ${iDate}`, M, y);
            pdf.text('Principal', PW - M - 30, y, { align: 'right' });

            y += 10;
            // const sPlace = schoolDetails.address?.split(' ')[0] || 'Jawalga';
            pdf.setFont('Times', 'bold');
            pdf.text(`Place - Ahmedpur`, M, y);

            const regBlob = pdf.output('blob');
            return URL.createObjectURL(regBlob);
        } catch (err) {
            console.error('General Register PDF generation failed', err);
            return null;
        }
    }
    public async generateTransferCertificatePdf(
        schoolDetails: SchoolDetails,
        formData: AdmissionPayload,
        serialNumber?: number
    ): Promise<string | null> {
        try {
            const pdf = new jsPDF('p', 'mm', 'a4');
            const PW = 210;
            const PH = 297;
            const M = 12;                   // Standard margin
            const CW = PW - M * 2;          // content width
            let y = 6;

            const val = (v?: string) => (v?.trim() || '-');

            const headerBlue: [number, number, number] = [46, 49, 146];
            const headerRed: [number, number, number] = [237, 28, 36];
            const black: [number, number, number] = [0, 0, 0];

            const sc = (c: [number, number, number]) => pdf.setTextColor(...c);
            const sd = (c: [number, number, number]) => pdf.setDrawColor(...c);

            // ── 0. BORDER FIRST ──
            const borderM = 5; // Reduced margin to "increase" the border square
            sd(black); pdf.setLineWidth(0.4);
            pdf.rect(borderM, borderM, PW - borderM * 2, PH - borderM * 3, 'D');

            // ── 1. Header (Standard high-fidelity design) ───────────────────
            y = borderM + 5;

            // Moved Trust Name "under the header"
            pdf.setFontSize(12); pdf.setFont('Times', 'bold'); sc(black);
            const trustName = schoolDetails.trust_name ?? "Rajmata Jijau Bahu-uddeshiya Shikshan Prasarak Mandal's";
            pdf.text(trustName, PW / 2, y, { align: 'center' });
            y += 2;

            const logoPath = schoolDetails.logo_image_name
                ? `/school-logos/${schoolDetails.logo_image_name}`
                : '/school-logos/school_logo.png';
            const logo = await this.loadImage(logoPath);
            if (logo) {
                pdf.addImage(logo, 'PNG', M - 4, y, 22, 22);
            }

            const kilbil = "Kilbil";
            let kX = 8 + 23;
            pdf.setFontSize(40); pdf.setFont('helvetica', 'bold');
            for (let i = 0; i < kilbil.length; i++) {
                sc(kilbil[i].toLowerCase() === 'i' ? headerRed : headerBlue);
                pdf.text(kilbil[i], kX, y + 16);
                kX += pdf.getTextWidth(kilbil[i]);
            }
            sc(headerBlue); pdf.setFontSize(32);
            pdf.text(" NATIONAL SCHOOL", kX, y + 16);
            y += 21;

            pdf.setFontSize(12);
            pdf.setFont('Times', 'bold');
            sc(black);
            const addressText = "S.N.17/2, Jawalga, Tq.Ahmedpur Dist.Latur";
            pdf.text(addressText, PW / 2, y, { align: 'center' });
            y += 9;

            pdf.setFontSize(12); pdf.setFont('Times', 'bold');
            pdf.text(`Email:- ${schoolDetails.other_details?.includes('@') ? schoolDetails.other_details : 'kilbil2006@gmail.com'}`, M, y);
            pdf.text(`Website :- kilbilnationalschool.org.in`, PW - M, y, { align: 'right' });
            //y += 6;

            sd(black); pdf.setLineWidth(0.4);
            pdf.line(borderM, y + 2, PW - borderM, y + 2);
            y += 8;

            pdf.setFontSize(12);
            pdf.setFont('Times', 'bold');
            pdf.text(`CSBE Affiliation No:${schoolDetails.affiliation_no || '1131205'}`, M, y);
            pdf.text(`School Code: 31192`, PW / 2, y, { align: 'center' });
            pdf.text(`UDISE No: 27280911702`, PW - M, y, { align: 'right' });
            y += 1;
            pdf.line(borderM, y + 2, PW - borderM, y + 2);
            y += 8;

            // ── 2. TC Identifiers ───────────────────────────────────────────
            pdf.setFontSize(12); pdf.setFont('Times', 'bold');
            pdf.text(`S.L.No. :- ${serialNumber || val(formData.sl_no)}`, M, y);
            pdf.text(`(Original Copy)`, PW / 2, y, { align: 'center' });
            pdf.text(`Admission No. :- ${val(formData.admission_no || formData.grn)}`, PW - M - 18, y, { align: 'right' });
            y += 10;

            pdf.setFontSize(16); pdf.setFont('Times', 'bold');
            const tcTitle = "TRANSFER CERTIFICATE";
            const tcTw = pdf.getTextWidth(tcTitle);
            pdf.text(tcTitle, PW / 2, y, { align: 'center' });
            pdf.setLineWidth(0.5);
            pdf.line(PW / 2 - tcTw / 2, y + 1.2, PW / 2 + tcTw / 2, y + 1.2);
            y += 12;

            pdf.setFontSize(13);
            pdf.setFont('Times', 'normal');
            pdf.text(`Pen No. ${val(formData.pen_number)}`, M, y);
            pdf.text(`Aadhar No.- ${val(formData.aadhaar_number)}`, PW - M, y, { align: 'right' });
            y += 12;

            // ── 3. Numbered Fields (1-19) ──────────────────────────────────
            const rows = [
                { id: '1', label: 'Name of Pupil', value: formData.full_name },
                { id: '2', label: 'Mother\'s Name', value: formData.mothers_name },
                { id: '3', label: 'Father\'s / Guardian Name', value: formData.fathers_name },
                { id: '4', label: 'Date of Birth (in figures)', value: formData.dob },
                { id: '', label: '        ( in words)', value: this.convertDateToWords(val(formData.dob)) },
                { id: '5', label: 'Place of Birth', value: formData.birth_place },
                { id: '6', label: 'Nationality', value: formData.nationality || 'Indian' },
                { id: '7', label: 'Religion / Caste', value: `${val(formData.religion)} - ${val(formData.caste)}` },
                { id: '8', label: 'Date of First admission in the school with class', value: `${val(formData.admission_date)} in class ${this.toRoman(val(formData.first_admitted_into))}` },
                { id: '9', label: 'Class in which the pupil last studied (in figures)', value: this.toRoman(formData.current_standard) },
                { id: '10', label: 'School/Board annual exam last taken with result', value: formData.exam_taken_result },
                { id: '11', label: 'Subject studied', value: formData.subjects_studied },
                { id: '12', label: 'Whether qualified for promotion to higher class', value: formData.promotion_qualified },
                { id: '13', label: 'Total no. of working days in the academic session', value: formData.total_working_days },
                { id: '14', label: 'Total working days pupil present in the school', value: formData.days_present },
                { id: '15', label: 'General Conduct', value: formData.conduct },
                { id: '16', label: 'Date of application for certificate', value: formData.application_date },
                { id: '17', label: 'Issue Date', value: formData.issue_date },
                { id: '18', label: 'Reason for leaving the school', value: formData.reason_for_leaving },
                { id: '19', label: 'Any other remarks', value: formData.remark },
            ];

            const col1X = M;
            const col2X = M + 105;
            const lineH = 8.5;

            rows.forEach((row) => {
                pdf.setFont('Times', 'bold');
                if (row.id) {
                    pdf.text(`${row.id}. ${row.label}`, col1X, y);
                } else {
                    pdf.text(`${row.label}`, col1X, y);
                }
                pdf.text(':', col2X, y);

                pdf.setFont('Times', 'normal');
                const valStr = val(row.value);
                const maxWidth = PW - col2X - M - 2;
                const lines = pdf.splitTextToSize(valStr, maxWidth);
                pdf.text(lines, col2X + 4, y);

                y += lineH + (lines.length > 1 ? (lines.length - 1) * 4 : 0);
            });

            // ── 4. Footer ──────────────────────────────────────────────────
            const footerY = 280; // Moved downwards
            sd(black); pdf.setLineWidth(0.4);
            pdf.line(borderM, footerY - 14, PW - borderM, footerY - 14);

            pdf.setFontSize(11); pdf.setFont('Times', 'bold');
            pdf.text('Clerk', M + 15, footerY + 3, { align: 'center' });
            pdf.text('Class Teacher', PW / 2 - 10, footerY + 3, { align: 'center' });
            pdf.text('Principal', PW - M - 25, footerY + 3, { align: 'center' });

            const blob = pdf.output('blob');
            return URL.createObjectURL(blob);
        } catch (err) {
            console.error('TC generation failed', err);
            return null;
        }
    }

    public async getTemplatesBySchool(schoolId: string): Promise<CertificateTemplate[]> {
        return await apiService.get<CertificateTemplate[]>(`${this.templateEndpoint}/school/${schoolId}`);
    }

    public async getTemplateFields(templateId: string): Promise<CertificateField[]> {
        return await apiService.get<CertificateField[]>(`${this.templateEndpoint}/${templateId}/fields`);
    }

    public renderHtmlTemplate(html: string, data: any): string {
        return html.replace(/{{([\w\.]+)}}/g, (match, key) => {
            const value = key.split('.').reduce((obj: any, k: string) => obj?.[k], data);
            return value !== undefined && value !== null ? String(value) : '';
        });
        // let result = html;

        // if (data.school_logo_base64) {
        //     result = result.replace(
        //         /\{\{school_logo_base64\}\}/g,
        //         data.school_logo_base64
        //     );
        // }

        // // if (data.student_photo) {
        // //     result = result.replace(
        // //         /\{\{student_photo\}\}/g,
        // //         data.student_photo
        // //     );
        // // }

        // // Then handle all other normal short values via regex
        // return result.replace(/{{([\w\.]+)}}/g, (match, key) => {
        //     const value = key.split('.').reduce((obj: any, k: string) => obj?.[k], data);
        //     return value !== undefined && value !== null ? String(value) : '';
        // });
    }

    public async generatePdfFromHtml(
        htmlContent: string,
        pageSize: string = 'a4',
        filename: string = 'certificate.pdf'
    ): Promise<string | null> {
        try {
            // Create a temporary container to render the HTML
            const container = document.createElement('div');
            container.style.position = 'absolute';
            container.style.left = '-9999px';
            container.style.top = '-9999px';
            container.style.width = pageSize === 'idcard' ? '86mm' : '210mm';
            container.innerHTML = htmlContent;
            document.body.appendChild(container);

            // Wait for any images to load
            const images = container.getElementsByTagName('img');
            await Promise.all(Array.from(images).map(img => {
                if (img.complete) return Promise.resolve();
                return new Promise(resolve => {
                    img.onload = resolve;
                    img.onerror = resolve;
                });
            }));

            const canvas = await html2canvas(container, {
                scale: 2,
                useCORS: true,
                logging: false,
                backgroundColor: '#ffffff'
            });

            document.body.removeChild(container);

            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: pageSize === 'idcard' ? [86, 140] : 'a4'
            });

            const imgProps = pdf.getImageProperties(imgData);
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);

            const blob = pdf.output('blob');
            return URL.createObjectURL(blob);
        } catch (err) {
            console.error('PDF generation from HTML failed', err);
            return null;
        }
    }

    public async generateHighQualityPdf(
        htmlContent: string,
        pageSize: string = 'a4'
    ): Promise<string | null> {
        try {
            const baseUrl = import.meta.env.VITE_REACT_APP_BASE_URL || '';
            const apiUrl = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;

            const response = await fetch(`${apiUrl}school-forms/render-puppeteer-pdf`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    html: htmlContent,
                    pageSize: pageSize
                }),
            });

            if (!response.ok) {
                throw new Error('Failed to render PDF on backend');
            }

            const blob = await response.blob();
            return URL.createObjectURL(blob);
        } catch (err) {
            console.error('High-quality PDF generation failed', err);
            return null;
        }
    }

    private toRoman(standard: string | undefined): string {
        if (!standard) return '-';
        const s = standard.trim().toLowerCase();

        // Custom matchers for common formats
        if (s.includes('1st') || s.includes('first') || s === '1') return 'I';
        if (s.includes('2nd') || s.includes('second') || s === '2') return 'II';
        if (s.includes('3rd') || s.includes('third') || s === '3') return 'III';
        if (s.includes('4th') || s.includes('fourth') || s === '4') return 'IV';
        if (s.includes('5th') || s.includes('fifth') || s === '5') return 'V';
        if (s.includes('6th') || s.includes('sixth') || s === '6') return 'VI';
        if (s.includes('7th') || s.includes('seventh') || s === '7') return 'VII';
        if (s.includes('8th') || s.includes('eighth') || s === '8') return 'VIII';
        if (s.includes('9th') || s.includes('ninth') || s === '9') return 'IX';
        if (s.includes('10th') || s.includes('tenth') || s === '10') return 'X';

        // For anything else (Nursery, LKG, etc.), return as is
        return standard.trim();
    }


    /**
     * Builds a TransferCertificateRecord snapshot from the same
     * AdmissionPayload + serialNumber used to render the PDF.
     * Internal use only — called by saveTransferCertificateRecord.
     */
    private buildTransferCertificatePayload(
        studentId: string,
        formData: AdmissionPayload | any,
        serialNumber?: number
    ): TransferCertificateRecord {
        const val = (v?: string) => (v?.trim() || '');

        const slNoVal = serialNumber !== undefined ? String(serialNumber) : val(formData.sl_no || formData.tc_number);

        return {
            student_id: studentId,

            sl_no: slNoVal,
            tc_number: slNoVal,
            admission_no: val(formData.admission_no || formData.grn),
            pen_number: val(formData.pen_number),
            aadhaar_number: val(formData.aadhaar_number),

            full_name: val(formData.full_name),
            mothers_name: val(formData.mothers_name),
            fathers_name: val(formData.fathers_name),
            dob: val(formData.dob),
            dob_in_words: this.convertDateToWords(val(formData.dob)),
            birth_place: val(formData.birth_place),
            nationality: val(formData.nationality) || 'Indian',
            religion: val(formData.religion),
            caste: val(formData.caste),

            admission_date: val(formData.admission_date),
            first_admitted_into: val(formData.first_admitted_into),
            current_standard: val(formData.current_standard),
            exam_taken_result: val(formData.exam_taken_result),
            subjects_studied: val(formData.subjects_studied),
            promotion_qualified: val(formData.promotion_qualified),
            total_working_days: val(formData.total_working_days),
            days_present: val(formData.days_present),
            conduct: val(formData.conduct),

            application_date: val(formData.application_date),
            issue_date: val(formData.issue_date),
            reason_for_leaving: val(formData.reason_for_leaving),
            remark: val(formData.remark),
        };
    }

    /**
     * Persists a full Transfer Certificate snapshot.
     */
    public async saveTransferCertificateRecord(
        schoolId: string,
        studentId: string,
        formData: AdmissionPayload | any,
        serialNumber?: number
    ): Promise<TransferCertificateRecord> {
        const payload = this.buildTransferCertificatePayload(studentId, formData, serialNumber);
        const res = await apiService.post2<TransferCertificateRecord, any>(
            `${this.endpoint}/school/${schoolId}/students/${studentId}/transfer-certificate`,
            payload
        );
        return res?.data || res;
    }

    /**
     * Retrieves the stored Transfer Certificate for a student using
     * schoolId + studentId. Returns null if no TC exists for this student.
     */
    public async getTransferCertificate(
        schoolId: string,
        studentId: string
    ): Promise<TransferCertificateRecord | null> {
        try {
            const res = await apiService.get<any>(
                `${this.endpoint}/school/${schoolId}/students/${studentId}/transfer-certificate`
            );
            if (res && res.data) {
                return res.data as TransferCertificateRecord;
            }
            if (res && res.id) {
                return res as TransferCertificateRecord;
            }
            return null;
        } catch (err) {
            console.error('Failed to fetch transfer certificate', err);
            return null;
        }
    }

    /**
     * Fetches generated Transfer Certificates list for a school (for Dashboard tab)
     */
    public async getGeneratedTransferCertificates(
        schoolId: string,
        page: number = 1,
        limit: number = 100,
        search: string = ''
    ): Promise<{ data: TransferCertificateRecord[]; total: number; page: number; totalPages: number }> {
        try {
            const res = await apiService.get<any>(
                `${this.endpoint}/school/${schoolId}/transfer-certificates`,
                { page, limit, search }
            );
            if (res && res.data && Array.isArray(res.data)) {
                return {
                    data: res.data,
                    total: res.total ?? res.data.length,
                    page: res.page ?? page,
                    totalPages: res.totalPages ?? 1
                };
            }
            if (Array.isArray(res)) {
                return {
                    data: res,
                    total: res.length,
                    page: 1,
                    totalPages: 1
                };
            }
            return { data: [], total: 0, page: 1, totalPages: 1 };
        } catch (err) {
            console.error('Failed to fetch generated transfer certificates list', err);
            return { data: [], total: 0, page: 1, totalPages: 1 };
        }
    }
}

export const schoolFormService = SchoolFormService.getInstance();
