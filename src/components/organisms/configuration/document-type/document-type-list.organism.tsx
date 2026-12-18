import React, { useEffect, useState } from 'react';
import { Table } from '@components/organisms';
import { documentTypeService } from '@services/document-type.service';
import { DocumentType } from '@dto/document-type.dto';
import toast from 'react-hot-toast';
import { DocumentTypeFormModal } from './document-type-form-modal.organism';
import { useNavigate } from 'react-router-dom';
import { TbListDetails } from 'react-icons/tb';
import { Icon } from '@components/atoms';

export const DocumentTypeList = () => {
    const [documentTypes, setDocumentTypes] = useState<DocumentType[]>([]);
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedDocType, setSelectedDocType] = useState<DocumentType | null>(null);
    const navigate = useNavigate();

    const fetchDocumentTypes = async () => {
        setLoading(true);
        try {
            const response = await documentTypeService.getDocumentTypes();
            if (response.success) {
                setDocumentTypes(response.data);
            }
        } catch (error) {
            toast.error('Failed to fetch document types');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDocumentTypes();
    }, []);

    const handleDelete = async (id: string) => {
        if (confirm('Are you sure you want to delete this document type? ALL associated fields will be removed.')) {
            try {
                await documentTypeService.deleteDocumentType(id);
                toast.success('Document Type deleted successfully');
                fetchDocumentTypes();
            } catch (error) {
                console.error(error);
                toast.error('Failed to delete document type');
            }
        }
    };

    const handleEdit = (id: string) => {
        const docType = documentTypes.find(d => d.id === id);
        if (docType) {
            setSelectedDocType(docType);
            setIsModalOpen(true);
        }
    };

    const handleAdd = () => {
        setSelectedDocType(null);
        setIsModalOpen(true);
    };

    const handleModalClose = () => {
        setIsModalOpen(false);
        setSelectedDocType(null);
    };

    const handleModalSuccess = () => {
        fetchDocumentTypes();
    };

    const handleManageFields = (id: string) => {
        navigate(`/configuration/document-types/${id}`);
    };

    const columns = [
        { header: 'Name', accessor: 'name' },
        { header: 'Key', accessor: 'key' },
        { header: 'Description', accessor: 'description' },
        { header: 'Fields', accessor: 'fieldCount' },
        { header: 'Actions', accessor: 'manage_action', contentPosition: 'center' as const }
    ];

    const tableData = documentTypes.map(d => ({
        ...d,
        fields_count: d.fields?.length || 0,
        manage_action: (
            <div className="flex justify-center">
                <button
                    onClick={() => handleManageFields(d.id)}
                    className="flex items-center gap-1 text-skin-theme hover:text-skin-theme-dark underline"
                >
                    <Icon icon={TbListDetails} size={18} />
                    Manage Fields
                </button>
            </div>
        )
    }));

    return (
        <div>
            <div className="flex justify-between items-center mb-6 mt-10">
                <h1 className="text-2xl font-bold text-gray-800">Document Types</h1>
                <button
                    className="bg-skin-theme text-black px-4 py-2 rounded hover:bg-skin-theme-dark transition-colors"
                    onClick={handleAdd}
                >
                    Add Document Type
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
                <DocumentTypeFormModal
                    isOpen={isModalOpen}
                    onClose={handleModalClose}
                    onSuccess={handleModalSuccess}
                    documentTypeToEdit={selectedDocType}
                />
            )}
        </div>
    );
};
