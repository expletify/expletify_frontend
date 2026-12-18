import React, { useRef, useState } from 'react';
import { Modal } from '@components/organisms';
import { DynamicForm, DynamicFormHandle } from '@components/organisms/dynamic-form/dynamic-form.organism';
import { FormFields, FormFieldData } from '@types';
import { DocumentType, CreateDocumentTypeDto, UpdateDocumentTypeDto } from '@dto/document-type.dto';
import { documentTypeService } from '@services/document-type.service';
import toast from 'react-hot-toast';

type DocumentTypeFormModalProps = {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    documentTypeToEdit?: DocumentType | null;
};

export const DocumentTypeFormModal = ({ isOpen, onClose, onSuccess, documentTypeToEdit }: DocumentTypeFormModalProps) => {
    const formRef = useRef<DynamicFormHandle>(null);
    const [loading, setLoading] = useState(false);

    const config: FormFields[] = [
        {
            name: 'name',
            label: 'Name',
            type: 'text',
            required: true,
            placeholder: 'aadhaar_card',
            value: documentTypeToEdit?.name || '',
        },
        {
            name: 'key',
            label: 'Key (Unique Identifier)',
            type: 'text',
            required: true,
            placeholder: 'aadhaar_card',
            value: documentTypeToEdit?.key || '',
            disabled: !!documentTypeToEdit // Disable key editing if strictly required, or allow it.
        },
        {
            name: 'description',
            label: 'Description',
            type: 'text-area',
            required: false,
            placeholder: 'Enter description',
            value: documentTypeToEdit?.description || '',
        },
        {
            name: 'model_name',
            label: 'Model Name',
            type: 'text',
            required: false,
            placeholder: 'gemini-1.5-flash',
            value: documentTypeToEdit?.model_name || '',
        },
        {
            name: 'system_instruction',
            label: 'System Instruction',
            type: 'text-area',
            required: false,
            placeholder: 'Prompt instructions for Gemini',
            value: documentTypeToEdit?.system_instruction || '',
            textAreaRows: 4
        }
    ];

    const handleSubmit = async (data: FormFieldData) => {
        setLoading(true);
        try {
            if (documentTypeToEdit) {
                // Update
                const updateDto: UpdateDocumentTypeDto = {
                    name: data.name as string,
                    description: data.description as string,
                    key: data.key as string,
                    model_name: data.model_name as string,
                    system_instruction: data.system_instruction as string,
                };
                const response = await documentTypeService.updateDocumentType(documentTypeToEdit.id, updateDto);
                if (response.success) {
                    toast.success('Document Type updated successfully');
                    onSuccess();
                    onClose();
                }
            } else {
                // Create
                const createDto: CreateDocumentTypeDto = {
                    name: data.name as string,
                    description: data.description as string,
                    key: data.key as string, // Ensure key is passed
                    model_name: data.model_name as string,
                    system_instruction: data.system_instruction as string,
                };
                const response = await documentTypeService.createDocumentType(createDto);
                if (response.success) {
                    toast.success('Document Type created successfully');
                    onSuccess();
                    onClose();
                }
            }
        } catch (error) {
            console.error(error);
            toast.error(documentTypeToEdit ? 'Failed to update document type' : 'Failed to create document type');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={documentTypeToEdit ? 'Edit Document Type' : 'Add Document Type'}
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
