import React, { useRef, useState, useEffect } from 'react';
import { Modal } from '@components/organisms';
import { DynamicForm, DynamicFormHandle } from '@components/organisms/dynamic-form/dynamic-form.organism';
import { FormFields, FormFieldData } from '@types';
import { Form, CreateFormDto, UpdateFormDto } from '@dto/form.dto';
import { formService } from '@services/form.service';
import { domainService } from '@services/domain.service';
import { Domain } from '@dto/domain.dto';
import toast from 'react-hot-toast';

type FormFormModalProps = {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    formToEdit?: Form | null;
};

export const FormFormModal = ({ isOpen, onClose, onSuccess, formToEdit }: FormFormModalProps) => {
    const formRef = useRef<DynamicFormHandle>(null);
    const [loading, setLoading] = useState(false);
    const [domains, setDomains] = useState<Domain[]>([]);

    useEffect(() => {
        const fetchDomains = async () => {
            try {
                const response = await domainService.getDomains();
                if (response.success) {
                    setDomains(response.data);
                }
            } catch (error) {
                console.error('Failed to fetch domains', error);
            }
        };
        fetchDomains();
    }, []);

    const domainOptions = domains.map(d => ({ value: d.id, label: d.name }));

    const config: FormFields[] = [
        {
            name: 'name',
            label: 'Name',
            type: 'text',
            required: true,
            placeholder: 'Enter form name',
            value: formToEdit?.name || '',
        },
        {
            name: 'domain_id',
            label: 'Domain',
            type: 'select',
            required: true,
            options: domainOptions,
            value: formToEdit?.domain_id || '',
        },
        {
            name: 'description',
            label: 'Description',
            type: 'text-area',
            required: false,
            placeholder: 'Enter description',
            value: formToEdit?.description || '',
        },
        {
            name: 'is_active',
            label: 'Active',
            type: 'checkbox',
            required: false,
            value: formToEdit ? formToEdit.is_active : true,
        },
    ];

    const handleSubmit = async (data: FormFieldData) => {
        setLoading(true);
        try {
            if (formToEdit) {
                // Update
                const updateDto: UpdateFormDto = {
                    name: data.name as string,
                    description: data.description as string,
                    domain_id: data.domain_id as string,
                    is_active: data.is_active as boolean,
                };
                const response = await formService.updateForm(formToEdit.id, updateDto);
                if (response.success) {
                    toast.success('Form updated successfully');
                    onSuccess();
                    onClose();
                }
            } else {
                // Create
                const createDto: CreateFormDto = {
                    name: data.name as string,
                    description: data.description as string,
                    domain_id: data.domain_id as string,
                    is_active: data.is_active as boolean,
                };
                const response = await formService.createForm(createDto);
                if (response.success) {
                    toast.success('Form created successfully');
                    onSuccess();
                    onClose();
                }
            }
        } catch (error) {
            console.error(error);
            toast.error(formToEdit ? 'Failed to update form' : 'Failed to create form');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={formToEdit ? 'Edit Form' : 'Create Form'}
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
