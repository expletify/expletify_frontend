import React, { useRef, useState } from 'react';
import { Modal } from '@components/organisms';
import { DynamicForm, DynamicFormHandle } from '@components/organisms/dynamic-form/dynamic-form.organism';
import { FormFields, FormFieldData } from '@types';
import { FormPage, CreateFormPageDto, UpdateFormPageDto } from '@dto/form-detail.dto';
import { formPageService } from '@services/form-page.service';
import toast from 'react-hot-toast';

type FormPageFormModalProps = {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    formId: string;
    pageToEdit?: FormPage | null;
    existingPageNumbers?: number[];
};

export const FormPageFormModal = ({ isOpen, onClose, onSuccess, formId, pageToEdit, existingPageNumbers = [] }: FormPageFormModalProps) => {
    const formRef = useRef<DynamicFormHandle>(null);
    const [loading, setLoading] = useState(false);

    // Generate page number options (1-20, excluding existing)
    const availablePageNumbers = Array.from({ length: 20 }, (_, i) => i + 1)
        .filter(num => !existingPageNumbers.includes(num) || num === pageToEdit?.page_number)
        .map(num => ({ value: num.toString(), label: `Page ${num}` }));

    const config: FormFields[] = [
        {
            name: 'page_number',
            label: 'Page Number',
            type: 'select',
            required: true,
            options: availablePageNumbers,
            value: pageToEdit?.page_number?.toString() || '',
        },
        {
            name: 'title',
            label: 'Page Title',
            type: 'text',
            required: false,
            placeholder: 'e.g., Personal Information',
            value: pageToEdit?.title || '',
        },
        {
            name: 'instruction',
            label: 'Page Instruction',
            type: 'text-area',
            required: false,
            placeholder: 'Instructions for filling this page',
            value: pageToEdit?.instruction || '',
            textAreaRows: 3,
        },
    ];

    const handleSubmit = async (data: FormFieldData) => {
        setLoading(true);
        try {
            if (pageToEdit) {
                // Update
                const updateDto: UpdateFormPageDto = {
                    page_number: parseInt(data.page_number as string),
                    title: data.title as string,
                    instruction: data.instruction as string,
                };
                const response = await formPageService.updateFormPage(pageToEdit.id, updateDto);
                if (response.success) {
                    toast.success('Page updated successfully');
                    onSuccess();
                    onClose();
                }
            } else {
                // Create
                const createDto: CreateFormPageDto = {
                    form_id: formId,
                    page_number: parseInt(data.page_number as string),
                    title: data.title as string,
                    instruction: data.instruction as string,
                };
                const response = await formPageService.createFormPage(createDto);
                if (response.success) {
                    toast.success('Page created successfully');
                    onSuccess();
                    onClose();
                }
            }
        } catch (error) {
            console.error(error);
            toast.error(pageToEdit ? 'Failed to update page' : 'Failed to create page');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={pageToEdit ? 'Edit Form Page' : 'Add Form Page'}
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
