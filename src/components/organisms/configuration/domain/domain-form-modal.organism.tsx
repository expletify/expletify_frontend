import React, { useEffect, useRef, useState } from 'react';
import { Modal } from '@components/organisms';
import { DynamicForm, DynamicFormHandle } from '@components/organisms/dynamic-form/dynamic-form.organism';
import { FormFields, FormFieldData } from '@types';
import { Domain, CreateDomainDto, UpdateDomainDto } from '@dto/domain.dto';
import { domainService } from '@services/domain.service';
import toast from 'react-hot-toast';

type DomainFormModalProps = {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    domainToEdit?: Domain | null;
};

export const DomainFormModal = ({ isOpen, onClose, onSuccess, domainToEdit }: DomainFormModalProps) => {
    const formRef = useRef<DynamicFormHandle>(null);
    const [loading, setLoading] = useState(false);

    const config: FormFields[] = [
        {
            name: 'name',
            label: 'Domain Name',
            type: 'text',
            required: true,
            placeholder: 'Enter domain name',
            value: domainToEdit?.name || '',
        },
        {
            name: 'description',
            label: 'Description',
            type: 'text-area',
            required: false,
            placeholder: 'Enter description',
            value: domainToEdit?.description || '',
        },
        {
            name: 'is_active',
            label: 'Is Active',
            type: 'checkbox',
            required: false,
            value: domainToEdit ? domainToEdit.is_active : true,
        },
    ];

    const handleSubmit = async (data: FormFieldData) => {
        setLoading(true);
        try {
            if (domainToEdit) {
                // Update
                const updateDto: UpdateDomainDto = {
                    name: data.name as string,
                    description: data.description as string,
                    is_active: data.is_active as boolean,
                };
                const response = await domainService.updateDomain(domainToEdit.id, updateDto);
                if (response.success) {
                    toast.success('Domain updated successfully');
                    onSuccess();
                    onClose();
                }
            } else {
                // Create
                const createDto: CreateDomainDto = {
                    name: data.name as string,
                    description: data.description as string,
                    is_active: data.is_active as boolean,
                };
                const response = await domainService.createDomain(createDto);
                if (response.success) {
                    toast.success('Domain created successfully');
                    onSuccess();
                    onClose();
                }
            }
        } catch (error) {
            console.error(error);
            toast.error(domainToEdit ? 'Failed to update domain' : 'Failed to create domain');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={domainToEdit ? 'Edit Domain' : 'Add Domain'}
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
