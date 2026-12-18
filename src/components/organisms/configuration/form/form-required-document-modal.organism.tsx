import React, { useRef, useState, useEffect } from 'react';
import { Modal } from '@components/organisms';
import { DynamicForm, DynamicFormHandle } from '@components/organisms/dynamic-form/dynamic-form.organism';
import { FormFields, FormFieldData } from '@types';
import { FormRequiredDocument, CreateFormRequiredDocumentDto, UpdateFormRequiredDocumentDto } from '@dto/form-detail.dto';
import { formRequiredDocumentService } from '@services/form-required-document.service';
import { documentTypeService } from '@services/document-type.service';
import { DocumentType } from '@dto/document-type.dto';
import toast from 'react-hot-toast';

type FormRequiredDocumentModalProps = {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    formId: string;
    documentToEdit?: FormRequiredDocument | null;
    existingDocumentTypeIds?: string[];
};

export const FormRequiredDocumentModal = ({
    isOpen,
    onClose,
    onSuccess,
    formId,
    documentToEdit,
    existingDocumentTypeIds = []
}: FormRequiredDocumentModalProps) => {
    const formRef = useRef<DynamicFormHandle>(null);
    const [loading, setLoading] = useState(false);
    const [documentTypes, setDocumentTypes] = useState<DocumentType[]>([]);

    useEffect(() => {
        const fetchDocumentTypes = async () => {
            try {
                const response = await documentTypeService.getDocumentTypes();
                if (response.success) {
                    setDocumentTypes(response.data);
                }
            } catch (error) {
                console.error('Failed to fetch document types', error);
            }
        };
        fetchDocumentTypes();
    }, []);

    // Filter out already added document types (except the one being edited)
    const availableDocumentTypes = documentTypes
        .filter(dt =>
            !existingDocumentTypeIds.includes(dt.id) ||
            dt.id === documentToEdit?.document_type_id
        )
        .map(dt => ({
            value: dt.id,
            label: dt.name
        }));

    const config: FormFields[] = documentToEdit ? [
        // When editing, only allow changing is_mandatory
        {
            name: 'is_mandatory',
            label: 'Mandatory Document',
            type: 'checkbox',
            required: false,
            value: documentToEdit.is_mandatory,
        },
    ] : [
        // When creating, allow selecting document type and setting mandatory flag
        {
            name: 'document_type_id',
            label: 'Document Type',
            type: 'select',
            required: true,
            options: availableDocumentTypes,
            value: '',
        },
        {
            name: 'is_mandatory',
            label: 'Mandatory Document',
            type: 'checkbox',
            required: false,
            value: true,
        },
    ];

    const handleSubmit = async (data: FormFieldData) => {
        setLoading(true);
        try {
            if (documentToEdit) {
                // Update
                const updateDto: UpdateFormRequiredDocumentDto = {
                    is_mandatory: data.is_mandatory as boolean,
                };
                const response = await formRequiredDocumentService.updateFormRequiredDocument(documentToEdit.id, updateDto);
                if (response.success) {
                    toast.success('Required document updated');
                    onSuccess();
                    onClose();
                }
            } else {
                // Create
                const createDto: CreateFormRequiredDocumentDto = {
                    form_id: formId,
                    document_type_id: data.document_type_id as string,
                    is_mandatory: data.is_mandatory as boolean,
                };
                const response = await formRequiredDocumentService.createFormRequiredDocument(createDto);
                if (response.success) {
                    toast.success('Required document added');
                    onSuccess();
                    onClose();
                }
            }
        } catch (error) {
            console.error(error);
            toast.error(documentToEdit ? 'Failed to update document' : 'Failed to add document');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={documentToEdit ? 'Edit Required Document' : 'Add Required Document'}
            onSubmit={() => formRef.current?.submit()}
            okButtonLabel={loading ? 'SAVING...' : 'SAVE'}
            width={45}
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
