import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Table } from '@components/organisms';
import { formService } from '@services/form.service';
import { Form } from '@dto/form.dto';
import toast from 'react-hot-toast';
import { FormFormModal } from './form-form-modal.organism';
import { TbListDetails } from 'react-icons/tb';

export const FormList = () => {
    const navigate = useNavigate();
    const [forms, setForms] = useState<Form[]>([]);
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedForm, setSelectedForm] = useState<Form | null>(null);

    const fetchForms = async () => {
        setLoading(true);
        try {
            const response = await formService.getForms();
            if (response.success) {
                setForms(response.data);
            }
        } catch (error) {
            toast.error('Failed to fetch forms');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchForms();
    }, []);

    const handleDelete = async (id: string) => {
        if (confirm('Are you sure you want to delete this form?')) {
            try {
                await formService.deleteForm(id);
                toast.success('Form deleted successfully');
                fetchForms();
            } catch (error) {
                console.error(error);
                toast.error('Failed to delete form');
            }
        }
    };

    const handleEdit = (id: string) => {
        const form = forms.find(f => f.id === id);
        if (form) {
            setSelectedForm(form);
            setIsModalOpen(true);
        }
    };

    const handleAction = (id: string) => {
        navigate(`/configuration/forms/${id}`);
    };

    const handleAdd = () => {
        setSelectedForm(null);
        setIsModalOpen(true);
    };

    const handleModalClose = () => {
        setIsModalOpen(false);
        setSelectedForm(null);
    };

    const handleModalSuccess = () => {
        fetchForms();
    };

    const columns = [
        { header: 'Name', accessor: 'name' },
        { header: 'Description', accessor: 'description' },
        { header: 'Active', accessor: 'is_active_display' },
        { header: 'Actions', accessor: 'actions', contentPosition: 'center' as const },
    ];

    const tableData = forms.map(f => ({
        ...f,
        is_active_display: f.is_active ? 'Yes' : 'No',
        actions: (
            <button
                onClick={() => handleAction(f.id)}
                className="text-blue-600 hover:text-blue-800 font-medium flex items-center justify-center"
                title="Manage Pages & Fields"
            >
                <TbListDetails className="inline mr-1" size={18} />
                Manage
            </button>
        )
    }));

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800">Forms</h1>
                <button
                    className="bg-skin-theme text-white px-4 py-2 rounded hover:bg-skin-theme-dark transition-colors"
                    onClick={handleAdd}
                >
                    Add Form
                </button>
            </div>

            {loading ? (
                <div className="flex justify-center p-8">Loading...</div>
            ) : (
                <div className="bg-white rounded shadow p-6">
                    <Table
                        keySelector="id"
                        data={tableData}
                        columns={columns}
                        showIndex={true}
                        onDelete={handleDelete}
                        onEdit={handleEdit}
                        varient={{ hover: 'row', border: 'bottom' }}
                    />
                </div>
            )}

            {isModalOpen && (
                <FormFormModal
                    isOpen={isModalOpen}
                    onClose={handleModalClose}
                    onSuccess={handleModalSuccess}
                    formToEdit={selectedForm}
                />
            )}
        </div>
    );
};
