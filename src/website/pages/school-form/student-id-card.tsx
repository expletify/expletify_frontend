import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { schoolFormService, SchoolDetails, StudentFormPayload } from '../../../services/school-form.service';
import toast from 'react-hot-toast';
import { CheckCircle, ArrowLeft } from 'lucide-react';

export const SchoolFormPage: React.FC = () => {
    const { schoolId } = useParams<{ schoolId: string }>();
    const [schoolDetails, setSchoolDetails] = useState<SchoolDetails | null>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [dobDay, setDobDay] = useState('');
    const [dobMonth, setDobMonth] = useState('');
    const [dobYear, setDobYear] = useState('');
    const [formData, setFormData] = useState<StudentFormPayload>({
        full_name: '',
        dob: '',
        detailed_address: '',
        blood_group: '',
        father_contact_number: '',
        mother_contact_number: ''
    });

    useEffect(() => {
        if (schoolId) {
            schoolFormService.getSchoolDetails(schoolId)
                .then(data => {
                    setSchoolDetails(data);
                })
                .catch(err => {
                    toast.error('Failed to load school details');
                })
                .finally(() => {
                    setLoading(false);
                });
        }
    }, [schoolId]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!schoolId) return;
        setSubmitting(true);
        try {
            const finalPayload = { ...formData, dob: `${dobDay}/${dobMonth}/${dobYear}` };
            await schoolFormService.submitStudentDetails(schoolId, finalPayload);
            toast.success('Form submitted successfully!');
            setIsSubmitted(true);
            setDobDay('');
            setDobMonth('');
            setDobYear('');
            setFormData({
                full_name: '',
                dob: '',
                detailed_address: '',
                blood_group: '',
                father_contact_number: '',
                mother_contact_number: ''
            });
        } catch (err) {
            toast.error('Failed to submit form');
        } finally {
            setSubmitting(false);
        }
    }

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center bg-gray-50"><p className="text-gray-500 text-lg animate-pulse">Loading school details...</p></div>;
    }

    if (!schoolDetails) {
        return <div className="min-h-screen flex items-center justify-center bg-gray-50"><p className="text-red-500 text-lg">School not found.</p></div>;
    }

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center py-10 px-4 sm:px-6 lg:px-8">
            <div className="max-w-xl w-full bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100">
                <div className="bg-gradient-to-r from-blue-600 to-indigo-700 py-6 px-8 flex flex-col items-center justify-center relative shadow-inner">
                    {schoolDetails.logo_image_name ? (
                        <div className="h-20 w-20 bg-white p-1 rounded-full shadow-md flex items-center justify-center mb-4 overflow-hidden">
                            {/* Assuming images are placed in the public/school-logos folder */}
                            <img src={`/school-logos/${schoolDetails.logo_image_name}`} alt={schoolDetails.name} className="h-full w-full object-contain rounded-full" onError={(e) => { e.currentTarget.src = 'https://via.placeholder.com/80?text=Logo' }} />

                        </div>
                    ) : (
                        <div className="h-20 w-20 bg-white p-1 rounded-full shadow-md flex items-center justify-center mb-4">
                            <span className="text-xl text-gray-400 font-bold uppercase">{schoolDetails.name.substring(0, 2)}</span>
                        </div>
                    )}
                    <h2 className="text-2xl font-bold text-white text-center">{schoolDetails.name}</h2>
                    <p className="text-blue-200 text-sm mt-1">{schoolDetails.contact_number || 'Welcome'}</p>
                </div>

                <div className="px-4 py-8">
                    {isSubmitted ? (
                        <div className="flex flex-col items-center justify-center text-center py-8 opacity-0 animate-[fadeIn_0.5s_ease-out_forwards]">
                            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6 shadow-sm">
                                <CheckCircle className="w-12 h-12 text-green-500" />
                            </div>
                            <h3 className="text-2xl font-bold text-gray-800 mb-2">Thank You!</h3>
                            <p className="text-gray-600 mb-8 max-w-sm">
                                The student ID card details for <span className="font-semibold text-gray-800">{schoolDetails.name}</span> have been submitted successfully.
                            </p>
                            <button
                                onClick={() => setIsSubmitted(false)}
                                className="flex items-center gap-2 bg-white border-2 border-indigo-600 text-indigo-600 font-semibold py-2.5 px-6 rounded-lg hover:bg-indigo-50 transition-colors shadow-sm"
                            >
                                <ArrowLeft className="w-4 h-4" /> Go Back to Form
                            </button>
                        </div>
                    ) : (
                        <>
                            <h3 className="text-lg font-semibold text-gray-800 mb-6 border-b pb-2">Student ID Card Form</h3>
                            <form onSubmit={handleSubmit} className="space-y-5">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                                        <input required type="text" name="full_name" value={formData.full_name} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-base outline-none" placeholder="Enter student's full name" />
                                    </div>

                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth *</label>
                                        <div className="flex gap-2">
                                            <select required value={dobDay} onChange={(e) => setDobDay(e.target.value)} className="w-1/3 px-2 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-base outline-none bg-white text-gray-700">
                                                <option value="" disabled>Day</option>
                                                {Array.from({ length: 31 }, (_, i) => i + 1).map(day => (
                                                    <option key={day} value={day.toString().padStart(2, '0')}>{day}</option>
                                                ))}
                                            </select>
                                            <select required value={dobMonth} onChange={(e) => setDobMonth(e.target.value)} className="w-1/3 px-2 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-base outline-none bg-white text-gray-700">
                                                <option value="" disabled>Month</option>
                                                {Array.from({ length: 12 }, (_, i) => i + 1).map(month => (
                                                    <option key={month} value={month.toString().padStart(2, '0')}>
                                                        {new Date(0, month - 1).toLocaleString('default', { month: 'short' })}
                                                    </option>
                                                ))}
                                            </select>
                                            <select required value={dobYear} onChange={(e) => setDobYear(e.target.value)} className="w-1/3 px-2 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-base outline-none bg-white text-gray-700">
                                                <option value="" disabled>Year</option>
                                                {Array.from({ length: 40 }, (_, i) => new Date().getFullYear() - i).map(year => (
                                                    <option key={year} value={year}>{year}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Blood Group</label>
                                        <select name="blood_group" value={formData.blood_group} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-base outline-none bg-white text-gray-700">
                                            <option value="" disabled>Select Blood Group</option>
                                            <option value="A+">A+</option>
                                            <option value="A-">A-</option>
                                            <option value="B+">B+</option>
                                            <option value="B-">B-</option>
                                            <option value="AB+">AB+</option>
                                            <option value="AB-">AB-</option>
                                            <option value="O+">O+</option>
                                            <option value="O-">O-</option>
                                        </select>
                                    </div>

                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Detailed Address *</label>
                                        <textarea required name="detailed_address" value={formData.detailed_address} onChange={handleChange} rows={3} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-base outline-none" placeholder="Complete residential address"></textarea>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Father's Contact</label>
                                        <input type="text" name="father_contact_number" value={formData.father_contact_number} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-base outline-none" placeholder="Phone number" />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Mother's Contact</label>
                                        <input type="text" name="mother_contact_number" value={formData.mother_contact_number} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-base outline-none" placeholder="Phone number" />
                                    </div>
                                </div>

                                <div className="pt-4">
                                    <button type="submit" disabled={submitting} className="w-full bg-indigo-600 text-white font-medium py-3 rounded-lg hover:bg-indigo-700 transition-colors shadow-md disabled:bg-indigo-400">
                                        {submitting ? 'Submitting...' : 'Submit Details'}
                                    </button>
                                </div>
                            </form>
                        </>
                    )}
                </div>
            </div>

            <div className="mt-8 text-center flex flex-col items-center">
                <span className="text-[10px] text-gray-400 font-bold tracking-widest uppercase mb-1">Powered by</span>
                <span className="text-sm text-gray-700 font-extrabold tracking-wide">EXPLETIFY</span>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}} />
        </div>
    );
};
