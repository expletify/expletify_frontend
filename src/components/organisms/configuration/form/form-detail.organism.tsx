import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { formService } from '@services/form.service';
import { formPageService } from '@services/form-page.service';
import { formFieldService } from '@services/form-field.service';
import { formRequiredDocumentService } from '@services/form-required-document.service';
import { Form } from '@dto/form.dto';
import { FormPage, FormField, FormRequiredDocument } from '@dto/form-detail.dto';
import toast from 'react-hot-toast';
import { FaArrowLeft, FaPlus, FaEdit, FaTrash, FaChevronDown, FaChevronRight } from 'react-icons/fa';
import { FormPageFormModal } from './form-page-form-modal.organism';
import { FormFieldFormModal } from './form-field-form-modal.organism';
import { FormRequiredDocumentModal } from './form-required-document-modal.organism';

export const FormDetail = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [form, setForm] = useState<Form | null>(null);
    const [pages, setPages] = useState<FormPage[]>([]);
    const [requiredDocuments, setRequiredDocuments] = useState<FormRequiredDocument[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'pages' | 'documents'>('pages');

    // Page modal state
    const [isPageModalOpen, setIsPageModalOpen] = useState(false);
    const [selectedPage, setSelectedPage] = useState<FormPage | null>(null);

    // Field modal state
    const [isFieldModalOpen, setIsFieldModalOpen] = useState(false);
    const [selectedField, setSelectedField] = useState<FormField | null>(null);
    const [selectedPageForField, setSelectedPageForField] = useState<string | null>(null);

    // Required document modal state
    const [isDocModalOpen, setIsDocModalOpen] = useState(false);
    const [selectedDoc, setSelectedDoc] = useState<FormRequiredDocument | null>(null);

    // Expanded pages state
    const [expandedPages, setExpandedPages] = useState<Set<string>>(new Set());

    // Fields by page
    const [fieldsByPage, setFieldsByPage] = useState<Record<string, FormField[]>>({});

    useEffect(() => {
        if (id) {
            fetchFormDetails();
        }
    }, [id]);

    const fetchFormDetails = async () => {
        setLoading(true);
        try {
            const [formRes, pagesRes, docsRes] = await Promise.all([
                formService.getForms(),
                formPageService.getFormPages(id!),
                formRequiredDocumentService.getFormRequiredDocuments(id!),
            ]);

            const currentForm = formRes.data.find(f => f.id === id);
            if (currentForm) {
                setForm(currentForm);
            }

            if (pagesRes.success) {
                setPages(pagesRes.data.sort((a, b) => a.page_number - b.page_number));
            }

            if (docsRes.success) {
                setRequiredDocuments(docsRes.data);
            }
        } catch (error) {
            toast.error('Failed to load form details');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const fetchFieldsForPage = async (pageId: string) => {
        try {
            const response = await formFieldService.getFormFields(pageId);
            if (response.success) {
                setFieldsByPage(prev => ({
                    ...prev,
                    [pageId]: response.data
                }));
            }
        } catch (error) {
            console.error('Failed to fetch fields', error);
        }
    };

    const togglePageExpansion = (pageId: string) => {
        const newExpanded = new Set(expandedPages);
        if (newExpanded.has(pageId)) {
            newExpanded.delete(pageId);
        } else {
            newExpanded.add(pageId);
            // Fetch fields if not already loaded
            if (!fieldsByPage[pageId]) {
                fetchFieldsForPage(pageId);
            }
        }
        setExpandedPages(newExpanded);
    };

    // Page handlers
    const handleAddPage = () => {
        setSelectedPage(null);
        setIsPageModalOpen(true);
    };

    const handleEditPage = (page: FormPage) => {
        setSelectedPage(page);
        setIsPageModalOpen(true);
    };

    const handleDeletePage = async (pageId: string) => {
        if (confirm('Are you sure you want to delete this page? All fields will also be deleted.')) {
            try {
                await formPageService.deleteFormPage(pageId);
                toast.success('Page deleted successfully');
                fetchFormDetails();
            } catch (error) {
                console.error(error);
                toast.error('Failed to delete page');
            }
        }
    };

    // Field handlers
    const handleAddField = (pageId: string) => {
        setSelectedField(null);
        setSelectedPageForField(pageId);
        setIsFieldModalOpen(true);
    };

    const handleEditField = (field: FormField, pageId: string) => {
        setSelectedField(field);
        setSelectedPageForField(pageId);
        setIsFieldModalOpen(true);
    };

    const handleDeleteField = async (fieldId: string, pageId: string) => {
        if (confirm('Are you sure you want to delete this field?')) {
            try {
                await formFieldService.deleteFormField(fieldId);
                toast.success('Field deleted successfully');
                fetchFieldsForPage(pageId);
            } catch (error) {
                console.error(error);
                toast.error('Failed to delete field');
            }
        }
    };

    // Document handlers
    const handleAddDocument = () => {
        setSelectedDoc(null);
        setIsDocModalOpen(true);
    };

    const handleEditDocument = (doc: FormRequiredDocument) => {
        setSelectedDoc(doc);
        setIsDocModalOpen(true);
    };

    const handleDeleteDocument = async (docId: string) => {
        if (confirm('Are you sure you want to remove this required document?')) {
            try {
                await formRequiredDocumentService.deleteFormRequiredDocument(docId);
                toast.success('Required document removed');
                fetchFormDetails();
            } catch (error) {
                console.error(error);
                toast.error('Failed to remove document');
            }
        }
    };

    const handlePageModalSuccess = () => {
        fetchFormDetails();
    };

    const handleFieldModalSuccess = () => {
        if (selectedPageForField) {
            fetchFieldsForPage(selectedPageForField);
        }
    };

    const handleDocModalSuccess = () => {
        fetchFormDetails();
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="text-lg">Loading...</div>
            </div>
        );
    }

    if (!form) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="text-lg text-red-500">Form not found</div>
            </div>
        );
    }

    return (
        <div className="p-6">
            {/* Header */}
            <div className="mb-6">
                <button
                    onClick={() => navigate('/configuration/forms')}
                    className="flex items-center text-blue-600 hover:text-blue-800 mb-4"
                >
                    <FaArrowLeft className="mr-2" /> Back to Forms
                </button>
                <h1 className="text-3xl font-bold text-gray-800">{form.name}</h1>
                {form.description && (
                    <p className="text-gray-600 mt-2">{form.description}</p>
                )}
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-300 mb-6">
                <div className="flex space-x-8">
                    <button
                        onClick={() => setActiveTab('pages')}
                        className={`pb-4 px-2 font-semibold transition-colors ${activeTab === 'pages'
                            ? 'text-blue-600 border-b-2 border-blue-600'
                            : 'text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        Pages & Fields ({pages.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('documents')}
                        className={`pb-4 px-2 font-semibold transition-colors ${activeTab === 'documents'
                            ? 'text-blue-600 border-b-2 border-blue-600'
                            : 'text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        Required Documents ({requiredDocuments.length})
                    </button>
                </div>
            </div>

            {/* Tab Content */}
            {activeTab === 'pages' && (
                <div>
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-semibold">Form Pages</h2>
                        <button
                            onClick={handleAddPage}
                            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 flex items-center"
                        >
                            <FaPlus className="mr-2" /> Add Page
                        </button>
                    </div>

                    {pages.length === 0 ? (
                        <div className="bg-gray-50 border border-gray-200 rounded p-8 text-center">
                            <p className="text-gray-500">No pages added yet. Click "Add Page" to get started.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {pages.map(page => (
                                <div key={page.id} className="bg-white border border-gray-200 rounded shadow-sm">
                                    {/* Page Header */}
                                    <div className="flex items-center justify-between p-4 bg-gray-50 border-b">
                                        <div className="flex items-center flex-1">
                                            <button
                                                onClick={() => togglePageExpansion(page.id)}
                                                className="mr-3 text-gray-600 hover:text-gray-800"
                                            >
                                                {expandedPages.has(page.id) ? <FaChevronDown /> : <FaChevronRight />}
                                            </button>
                                            <div>
                                                <h3 className="font-semibold text-lg">
                                                    Page {page.page_number}: {page.title || 'Untitled'}
                                                </h3>
                                                {page.instruction && (
                                                    <p className="text-sm text-gray-600">{page.instruction}</p>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex space-x-2">
                                            <button
                                                onClick={() => handleAddField(page.id)}
                                                className="text-green-600 hover:text-green-800 px-3 py-1 border border-green-600 rounded"
                                            >
                                                <FaPlus className="inline mr-1" /> Field
                                            </button>
                                            <button
                                                onClick={() => handleEditPage(page)}
                                                className="text-blue-600 hover:text-blue-800 p-2"
                                            >
                                                <FaEdit />
                                            </button>
                                            <button
                                                onClick={() => handleDeletePage(page.id)}
                                                className="text-red-600 hover:text-red-800 p-2"
                                            >
                                                <FaTrash />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Page Fields (Expandable) */}
                                    {expandedPages.has(page.id) && (
                                        <div className="p-4">
                                            {!fieldsByPage[page.id] ? (
                                                <div className="text-center py-4 text-gray-500">Loading fields...</div>
                                            ) : fieldsByPage[page.id].length === 0 ? (
                                                <div className="text-center py-4 text-gray-500">
                                                    No fields added yet.
                                                </div>
                                            ) : (
                                                <div className="overflow-x-auto">
                                                    <table className="min-w-full divide-y divide-gray-200">
                                                        <thead className="bg-gray-50">
                                                            <tr>
                                                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                                                                    Label
                                                                </th>
                                                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                                                                    Type
                                                                </th>
                                                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                                                                    UI Selector
                                                                </th>
                                                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                                                                    Mapped Field
                                                                </th>
                                                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                                                                    Required
                                                                </th>
                                                                <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">
                                                                    Actions
                                                                </th>
                                                            </tr>
                                                        </thead>
                                                        <tbody className="bg-white divide-y divide-gray-200">
                                                            {fieldsByPage[page.id].map(field => (
                                                                <tr key={field.id} className="hover:bg-gray-50">
                                                                    <td className="px-4 py-3 text-sm">{field.label}</td>
                                                                    <td className="px-4 py-3 text-sm">
                                                                        <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                                                                            {field.field_type}
                                                                        </span>
                                                                        {field.date_pattern && (
                                                                            <div className="text-[10px] text-gray-500 mt-1 font-mono">
                                                                                Pattern: {field.date_pattern}
                                                                            </div>
                                                                        )}
                                                                        {field.field_options && field.field_options.length > 0 && (
                                                                            <div className="text-[10px] text-green-600 mt-1 font-bold">
                                                                                {field.field_options.length} mappings
                                                                            </div>
                                                                        )}
                                                                    </td>
                                                                    <td className="px-4 py-3 text-sm text-gray-600">
                                                                        {field.ui_selector_id || '-'}
                                                                    </td>
                                                                    <td className="px-4 py-3 text-sm text-gray-600">
                                                                        {field.mapped_document_field ? (
                                                                            <div>
                                                                                <div className="font-medium text-gray-700">
                                                                                    {field.mapped_document_field.document_type?.name || 'Unknown Type'}
                                                                                </div>
                                                                                <div className="text-xs text-gray-500">
                                                                                    {field.mapped_document_field.field_key}
                                                                                </div>
                                                                            </div>
                                                                        ) : '-'}
                                                                    </td>
                                                                    <td className="px-4 py-3 text-sm">
                                                                        {field.is_required ? (
                                                                            <span className="text-red-600 font-semibold">Yes</span>
                                                                        ) : (
                                                                            <span className="text-gray-500">No</span>
                                                                        )}
                                                                    </td>
                                                                    <td className="px-4 py-3 text-sm text-right">
                                                                        <button
                                                                            onClick={() => handleEditField(field, page.id)}
                                                                            className="text-blue-600 hover:text-blue-800 mr-3"
                                                                        >
                                                                            <FaEdit />
                                                                        </button>
                                                                        <button
                                                                            onClick={() => handleDeleteField(field.id, page.id)}
                                                                            className="text-red-600 hover:text-red-800"
                                                                        >
                                                                            <FaTrash />
                                                                        </button>
                                                                    </td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'documents' && (
                <div>
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-semibold">Required Documents</h2>
                        <button
                            onClick={handleAddDocument}
                            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 flex items-center"
                        >
                            <FaPlus className="mr-2" /> Add Document
                        </button>
                    </div>

                    {requiredDocuments.length === 0 ? (
                        <div className="bg-gray-50 border border-gray-200 rounded p-8 text-center">
                            <p className="text-gray-500">No required documents added yet.</p>
                        </div>
                    ) : (
                        <div className="bg-white border border-gray-200 rounded shadow-sm overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Document Type
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Mandatory
                                        </th>
                                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {requiredDocuments.map(doc => (
                                        <tr key={doc.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-gray-900">
                                                    {doc.document_type?.name || 'Unknown'}
                                                </div>
                                                <div className="text-sm text-gray-500">
                                                    {doc.document_type?.key || ''}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {doc.is_mandatory ? (
                                                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                                                        Mandatory
                                                    </span>
                                                ) : (
                                                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                                                        Optional
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <button
                                                    onClick={() => handleEditDocument(doc)}
                                                    className="text-blue-600 hover:text-blue-900 mr-4"
                                                >
                                                    <FaEdit className="inline" />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteDocument(doc.id)}
                                                    className="text-red-600 hover:text-red-900"
                                                >
                                                    <FaTrash className="inline" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* Modals */}
            {isPageModalOpen && (
                <FormPageFormModal
                    isOpen={isPageModalOpen}
                    onClose={() => setIsPageModalOpen(false)}
                    onSuccess={handlePageModalSuccess}
                    formId={id!}
                    pageToEdit={selectedPage}
                    existingPageNumbers={pages.map(p => p.page_number)}
                />
            )}

            {isFieldModalOpen && selectedPageForField && (
                <FormFieldFormModal
                    isOpen={isFieldModalOpen}
                    onClose={() => setIsFieldModalOpen(false)}
                    onSuccess={handleFieldModalSuccess}
                    formId={id!}
                    pageId={selectedPageForField}
                    fieldToEdit={selectedField}
                />
            )}

            {isDocModalOpen && (
                <FormRequiredDocumentModal
                    isOpen={isDocModalOpen}
                    onClose={() => setIsDocModalOpen(false)}
                    onSuccess={handleDocModalSuccess}
                    formId={id!}
                    documentToEdit={selectedDoc}
                    existingDocumentTypeIds={requiredDocuments.map(d => d.document_type_id)}
                />
            )}
        </div>
    );
};
