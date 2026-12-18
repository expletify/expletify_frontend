import React, { useRef, useState } from 'react';
import { Modal } from '@components/organisms';
import { DynamicForm, DynamicFormHandle } from '@components/organisms/dynamic-form/dynamic-form.organism';
import { FormFields, FormFieldData } from '@types';
import { DocumentField, CreateDocumentFieldDto, UpdateDocumentFieldDto } from '@dto/document-type.dto';
import { documentTypeService } from '@services/document-type.service';
import toast from 'react-hot-toast';

type DocumentFieldFormModalProps = {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    documentTypeId: string;
    fieldToEdit?: DocumentField | null;
};

export const DocumentFieldFormModal = ({ isOpen, onClose, onSuccess, documentTypeId, fieldToEdit }: DocumentFieldFormModalProps) => {
    const formRef = useRef<DynamicFormHandle>(null);
    const [loading, setLoading] = useState(false);

    const config: FormFields[] = [
        {
            name: 'field_key',
            label: 'Field Key',
            type: 'text',
            required: true,
            placeholder: 'e.g. date_of_birth',
            value: fieldToEdit?.field_key || '',
        },
        {
            name: 'description',
            label: 'Description',
            type: 'text-area',
            required: false,
            placeholder: 'Enter description',
            value: fieldToEdit?.description || '',
        },
        {
            name: 'data_type',
            label: 'Data Type',
            type: 'select',
            required: true,
            options: [
                { value: 'string', label: 'String' },
                { value: 'number', label: 'Number' },
                { value: 'date', label: 'Date' },
                { value: 'boolean', label: 'Boolean' },
                { value: 'address', label: 'Address' },
            ],
            value: fieldToEdit?.data_type || 'string',
        },
        {
            name: 'is_required',
            label: 'Is Required',
            type: 'checkbox',
            required: false,
            value: fieldToEdit ? fieldToEdit.is_required : false,
        },
    ];

    const handleSubmit = async (data: FormFieldData) => {
        setLoading(true);
        try {
            if (fieldToEdit) {
                // Update
                const updateDto: UpdateDocumentFieldDto = {
                    field_key: data.field_key as string,
                    description: data.description as string,
                    data_type: data.data_type as string,
                    is_required: data.is_required as boolean,
                };
                const response = await documentTypeService.updateDocumentField(fieldToEdit.id, updateDto);
                if (response.success) {
                    toast.success('Field updated successfully');
                    onSuccess();
                    onClose();
                }
            } else {
                // Create
                const createDto: CreateDocumentFieldDto = {
                    document_type_id: documentTypeId,
                    field_key: data.field_key as string,
                    description: data.description as string,
                    data_type: data.data_type as string,
                    is_required: data.is_required as boolean,
                };
                const response = await documentTypeService.addDocumentField(createDto);
                if (response.success) {
                    toast.success('Field added successfully');
                    onSuccess();
                    onClose();
                }
            }
        } catch (error) {
            console.error(error);
            toast.error(fieldToEdit ? 'Failed to update field' : 'Failed to add field');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={fieldToEdit ? 'Edit Field' : 'Add Field'}
            onSubmit={() => formRef.current?.submit()}
            okButtonLabel={loading ? 'SAVING...' : 'SAVE'}
            width={40}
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
