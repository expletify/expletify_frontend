import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { documentTypeService } from '@services/document-type.service';
import { DocumentType, DocumentField } from '@dto/document-type.dto';
import { Table } from '@components/organisms';
import { Button, Icon } from '@components/atoms';
import { IoArrowBack } from 'react-icons/io5';
import toast from 'react-hot-toast';
import { DocumentFieldFormModal } from './document-field-form-modal.organism';

export const DocumentTypeDetail = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [documentType, setDocumentType] = useState<DocumentType | null>(null);
    const [loading, setLoading] = useState(false);
    const [isFieldModalOpen, setIsFieldModalOpen] = useState(false);
    const [selectedField, setSelectedField] = useState<DocumentField | null>(null);

    const fetchDetails = async () => {
        if (!id) return;
        setLoading(true);
        try {
            // Re-using getDocumentTypes and filtering because there is no getDocumentTypeById endpoint implemented in frontend service yet.
            // Efficient way would be to implement getById in backend/service. 
            // Current backend schemaManager has getDocumentTypeByKey but not by Id exposed specifically? 
            // Actually DocumentTypeController has update/delete by ID, so getById exists implicitly? No, likely listed in getAll.
            // Let's use getAll and find for now.
            const response = await documentTypeService.getDocumentTypes();
            if (response.success) {
                const doc = response.data.find(d => d.id === id);
                if (doc) {
                    setDocumentType(doc);
                } else {
                    toast.error('Document Type not found');
                    navigate('/configuration/document-types');
                }
            }
        } catch (error) {
            console.error(error);
            toast.error('Failed to fetch document details');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDetails();
    }, [id]);

    const handleBack = () => {
        navigate('/configuration/document-types');
    };

    const handleAddField = () => {
        setSelectedField(null);
        setIsFieldModalOpen(true);
    };

    const handleEditField = (fieldId: string) => {
        const field = documentType?.fields?.find(f => f.id === fieldId) || null;
        if (field) {
            setSelectedField(field);
            setIsFieldModalOpen(true);
        }
    };

    const handleFieldModalClose = () => {
        setIsFieldModalOpen(false);
        setSelectedField(null);
    };

    const handleFieldModalSuccess = () => {
        fetchDetails();
    };

    const handleDeleteField = async (fieldId: string) => {
        if (confirm('Are you sure you want to delete this field?')) {
            try {
                await documentTypeService.deleteDocumentField(fieldId);
                toast.success('Field deleted');
                fetchDetails();
            } catch (error) {
                console.error(error);
                toast.error('Failed to delete field');
            }
        }
    };

    const columns = [
        { header: 'Key', accessor: 'field_key' },
        { header: 'Description', accessor: 'description' },
        { header: 'Data Type', accessor: 'data_type' },
        { header: 'Required', accessor: 'is_required_display' },
    ];

    const fieldsData = (documentType?.fields || []).map(f => ({
        ...f,
        is_required_display: f.is_required ? 'Yes' : 'No'
    }));

    if (loading) return <div className="p-8 text-center">Loading...</div>;
    if (!documentType) return <div className="p-8 text-center">Document Type not found</div>;

    return (
        <div>
            <div className="flex items-center gap-4 mb-6 mt-10">
                <Button varient="no-background-border" onClick={handleBack} className="!p-0">
                    <Icon icon={IoArrowBack} size={24} />
                </Button>
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">{documentType.name}</h1>
                    <p className="text-gray-500">{documentType.key}</p>
                </div>
                <div className="ml-auto">
                    <Button
                        onClick={handleAddField}
                        className="bg-skin-theme text-black hover:bg-skin-theme-dark"
                    >
                        Add Field
                    </Button>
                </div>
            </div>

            <div className="bg-white rounded shadow p-6">
                <h2 className="text-lg font-semibold mb-4 text-skin-theme-dark">Document Fields</h2>
                <Table
                    keySelector="id"
                    data={fieldsData}
                    columns={columns}
                    showIndex={true}
                    onDelete={handleDeleteField}
                    onEdit={handleEditField}
                    varient={{ hover: 'row', border: 'bottom' }}
                />
            </div>

            {isFieldModalOpen && (
                <DocumentFieldFormModal
                    isOpen={isFieldModalOpen}
                    onClose={handleFieldModalClose}
                    onSuccess={handleFieldModalSuccess}
                    documentTypeId={id || ''}
                    fieldToEdit={selectedField}
                />
            )}
        </div>
    );
};
