import React, { useRef, useState, useEffect } from 'react';
import { Modal } from '@components/organisms';
import { DynamicForm, DynamicFormHandle } from '@components/organisms/dynamic-form/dynamic-form.organism';
import { FormFields, FormFieldData } from '@types';
import { FormField, CreateFormFieldDto, UpdateFormFieldDto } from '@dto/form-detail.dto';
import { formFieldService } from '@services/form-field.service';
import { documentTypeService } from '@services/document-type.service';
import { DocumentType } from '@dto/document-type.dto';
import { FieldOptionMapping } from '@dto/form-detail.dto';
import { FaTrash, FaPlus } from 'react-icons/fa';
import toast from 'react-hot-toast';

type FormFieldFormModalProps = {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    formId: string;
    pageId: string;
    fieldToEdit?: FormField | null;
};

export const FormFieldFormModal = ({ isOpen, onClose, onSuccess, formId, pageId, fieldToEdit }: FormFieldFormModalProps) => {
    const formRef = useRef<DynamicFormHandle>(null);
    const [loading, setLoading] = useState(false);
    const [documentTypes, setDocumentTypes] = useState<DocumentType[]>([]);
    const [selectedDocumentType, setSelectedDocumentType] = useState<string>('');
    const [documentFieldOptions, setDocumentFieldOptions] = useState<{ value: string; label: string }[]>([]);
    const [fieldType, setFieldType] = useState<string>(fieldToEdit?.field_type || 'text');
    const [fieldOptions, setFieldOptions] = useState<FieldOptionMapping[]>(fieldToEdit?.field_options || []);
    const [datePattern, setDatePattern] = useState<string>(fieldToEdit?.date_pattern || '');

    const [sourceType, setSourceType] = useState<'document' | 'manual'>(fieldToEdit?.manual_field_key ? 'manual' : 'document');
    const [manualFieldKey, setManualFieldKey] = useState<string>(fieldToEdit?.manual_field_key || '');

    useEffect(() => {
        const fetchDocumentTypes = async () => {
            try {
                const response = await documentTypeService.getDocumentTypes();
                if (response.success) {
                    setDocumentTypes(response.data);

                    // If editing, pre-select the document type
                    if (fieldToEdit?.mapped_document_field?.document_type_id) {
                        setSelectedDocumentType(fieldToEdit.mapped_document_field.document_type_id);
                    }
                }
            } catch (error) {
                console.error('Failed to fetch document types', error);
            }
        };
        fetchDocumentTypes();
    }, [fieldToEdit]);

    // Update document field options when document type changes
    useEffect(() => {
        if (selectedDocumentType) {
            const selectedType = documentTypes.find(dt => dt.id === selectedDocumentType);
            if (selectedType?.fields) {
                const options = selectedType.fields.map(field => ({
                    value: field.id,
                    label: `${field.field_key} (${field.data_type})`
                }));
                setDocumentFieldOptions(options);
            } else {
                setDocumentFieldOptions([]);
            }
        } else {
            setDocumentFieldOptions([]);
        }
    }, [selectedDocumentType, documentTypes]);

    const fieldTypeOptions = [
        { value: 'text', label: 'Text' },
        { value: 'email', label: 'Email' },
        { value: 'number', label: 'Number' },
        { value: 'tel', label: 'Phone' },
        { value: 'date', label: 'Date' },
        { value: 'select', label: 'Dropdown' },
        { value: 'radio', label: 'Radio' },
        { value: 'checkbox', label: 'Checkbox' },
        { value: 'textarea', label: 'Text Area' },
    ];

    const documentTypeOptions = documentTypes.map(dt => ({
        value: dt.id,
        label: dt.name
    }));

    const config: FormFields[] = [
        {
            name: 'label',
            label: 'Field Label',
            type: 'text',
            required: true,
            placeholder: 'e.g., Full Name',
            value: fieldToEdit?.label || '',
        },
        {
            name: 'field_type',
            label: 'Field Type',
            type: 'select',
            required: true,
            options: fieldTypeOptions,
            value: fieldType,
            onChange: (value: string | boolean) => setFieldType(value as string),
        },
        {
            name: 'ui_selector_id',
            label: 'UI Selector (CSS/ID)',
            type: 'text',
            required: false,
            placeholder: '#fullname or .name-input',
            value: fieldToEdit?.ui_selector_id || '',
        },
        {
            name: 'date_pattern_group',
            label: 'Date Pattern',
            type: 'custom',
            customContent: (fieldType === 'date' && (
                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date Pattern (Format)</label>
                    <select
                        className="w-full border border-gray-300 rounded-md p-2"
                        value={datePattern}
                        onChange={(e) => setDatePattern(e.target.value)}
                    >
                        <option value="">Default (Browser Default)</option>
                        <option value="DD-MM-YYYY">DD-MM-YYYY</option>
                        <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                        <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                        <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                    </select>
                    <p className="text-xs text-gray-500 mt-1">Select the format the target website expects.</p>
                </div>
            )) || null
        },
        {
            name: 'field_options_group',
            label: 'Option Mappings',
            type: 'custom',
            customContent: (['radio', 'select'].includes(fieldType) && (
                <div className="mb-4 border p-4 rounded bg-gray-50">
                    <div className="flex justify-between items-center mb-2">
                        <label className="block text-sm font-bold text-gray-700">Value Mappings</label>
                        <button
                            type="button"
                            onClick={() => setFieldOptions([...fieldOptions, { extractedValue: '', targetValue: '' }])}
                            className="text-blue-600 hover:text-blue-800 text-sm flex items-center"
                        >
                            <FaPlus className="mr-1" /> Add Mapping
                        </button>
                    </div>
                    <p className="text-xs text-gray-500 mb-3">Map extracted values (e.g. Male) to target IDs or Values.</p>

                    {fieldOptions.length === 0 ? (
                        <p className="text-sm text-gray-400 italic">No mappings added yet.</p>
                    ) : (
                        <div className="space-y-3">
                            {fieldOptions.map((opt, index) => (
                                <div key={index} className="flex flex-col gap-2 p-3 bg-white border rounded shadow-sm relative">
                                    <button
                                        type="button"
                                        onClick={() => setFieldOptions(fieldOptions.filter((_, i) => i !== index))}
                                        className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                                    >
                                        <FaTrash size={12} />
                                    </button>
                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <label className="text-[10px] uppercase text-gray-500 font-bold">Extracted Value</label>
                                            <input
                                                type="text"
                                                placeholder="e.g. Male"
                                                className="w-full text-sm border rounded p-1"
                                                value={opt.extractedValue}
                                                onChange={(e) => {
                                                    const newOpts = [...fieldOptions];
                                                    newOpts[index].extractedValue = e.target.value;
                                                    setFieldOptions(newOpts);
                                                }}
                                            />
                                        </div>
                                        <div>
                                            <label className="text-[10px] uppercase text-gray-500 font-bold">Target Value</label>
                                            <input
                                                type="text"
                                                placeholder="Value or #ID"
                                                className="w-full text-sm border rounded p-1"
                                                value={opt.targetSelector || opt.targetValue || opt.targetText || ''}
                                                onChange={(e) => {
                                                    const val = e.target.value;
                                                    const newOpts = [...fieldOptions];
                                                    // Simple heuristic: if it starts with # or . it's likely a selector
                                                    if (val.startsWith('#') || val.startsWith('.')) {
                                                        newOpts[index].targetSelector = val;
                                                        delete newOpts[index].targetValue;
                                                        delete newOpts[index].targetText;
                                                    } else {
                                                        newOpts[index].targetValue = val;
                                                        delete newOpts[index].targetSelector;
                                                        delete newOpts[index].targetText;
                                                    }
                                                    setFieldOptions(newOpts);
                                                }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )) || null
        },
        {
            name: 'source_type_group',
            label: 'Data Source',
            type: 'custom',
            customContent: (
                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Source Type</label>
                    <div className="flex space-x-4">
                        <label className="flex items-center">
                            <input
                                type="radio"
                                className="form-radio"
                                name="sourceType"
                                value="document"
                                checked={sourceType === 'document'}
                                onChange={() => setSourceType('document')}
                            />
                            <span className="ml-2">Document Extraction</span>
                        </label>
                        <label className="flex items-center">
                            <input
                                type="radio"
                                className="form-radio"
                                name="sourceType"
                                value="manual"
                                checked={sourceType === 'manual'}
                                onChange={() => setSourceType('manual')}
                            />
                            <span className="ml-2">Manual Input</span>
                        </label>
                    </div>
                </div>
            )
        },
        {
            name: 'manual_field_key',
            label: 'Manual Field Key',
            type: sourceType === 'manual' ? 'text' : 'hidden',
            required: sourceType === 'manual',
            placeholder: 'e.g., email, mobile',
            value: manualFieldKey,
            onChange: (value: any) => {
                // Ensure we get the string value, handling both Event objects and direct values
                const val = value?.target ? value.target.value : value;
                setManualFieldKey(val as string);
            },
        },
        {
            name: 'document_type_id',
            label: 'Document Type (Optional)',
            type: sourceType === 'document' ? 'select' : 'hidden',
            required: false,
            options: [{ value: '', label: 'None' }, ...documentTypeOptions],
            value: selectedDocumentType || '',
            onChange: (value: string | boolean) => {
                const val = value as string;
                setSelectedDocumentType(val);
                // Reset document field selection when document type changes
                if (formRef.current) {
                    // Clear the mapped_document_field_id field
                    const formData = formRef.current as any;
                    if (formData.resetField) {
                        formData.resetField('mapped_document_field_id');
                    }
                }
            },
        },
        {
            name: 'mapped_document_field_id',
            label: 'Document Field',
            type: sourceType === 'document' ? 'select' : 'hidden',
            required: false,
            options: [{ value: '', label: selectedDocumentType ? 'Select a field' : 'Select document type first' }, ...documentFieldOptions],
            value: fieldToEdit?.mapped_document_field_id || '',
            disabled: !selectedDocumentType,
        },
        {
            name: 'is_required',
            label: 'Required Field',
            type: 'checkbox',
            required: false,
            value: fieldToEdit ? fieldToEdit.is_required : false,
        },
    ];

    const handleSubmit = async (data: FormFieldData) => {
        setLoading(true);
        try {
            const commonData = {
                mapped_document_field_id: sourceType === 'document' ? ((data.mapped_document_field_id as string) || null) : null,
                manual_field_key: sourceType === 'manual' ? manualFieldKey : null,
                field_options: ['radio', 'select'].includes(fieldType) ? fieldOptions : null,
                date_pattern: fieldType === 'date' ? datePattern : null,
            };

            if (fieldToEdit) {
                // Update
                const updateDto: UpdateFormFieldDto = {
                    label: data.label as string,
                    field_type: data.field_type as string,
                    ui_selector_id: data.ui_selector_id as string || undefined,
                    is_required: data.is_required as boolean,
                    ...commonData
                };
                const response = await formFieldService.updateFormField(fieldToEdit.id, updateDto);
                if (response.success) {
                    toast.success('Field updated successfully');
                    onSuccess();
                    onClose();
                }
            } else {
                // Create
                const createDto: CreateFormFieldDto = {
                    form_id: formId,
                    form_page_id: pageId,
                    label: data.label as string,
                    field_type: data.field_type as string,
                    ui_selector_id: data.ui_selector_id as string || undefined,
                    is_required: data.is_required as boolean,
                    ...commonData
                };
                const response = await formFieldService.createFormField(createDto);
                if (response.success) {
                    toast.success('Field created successfully');
                    onSuccess();
                    onClose();
                }
            }
        } catch (error) {
            console.error(error);
            toast.error(fieldToEdit ? 'Failed to update field' : 'Failed to create field');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={fieldToEdit ? 'Edit Form Field' : 'Add Form Field'}
            onSubmit={() => formRef.current?.submit()}
            okButtonLabel={loading ? 'SAVING...' : 'SAVE'}
            width={50}
        >
            <DynamicForm
                ref={formRef}
                config={config}
                showSubmit={false}
                onSubmit={handleSubmit}
            />
        </Modal>
    );
};
