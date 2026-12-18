import React, { useEffect, useState } from 'react';
import { Table } from '@components/organisms';
import { domainService } from '@services/domain.service';
import { Domain } from '@dto/domain.dto';
import toast from 'react-hot-toast';
import { DomainFormModal } from './domain-form-modal.organism';

export const DomainList = () => {
    const [domains, setDomains] = useState<Domain[]>([]);
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedDomain, setSelectedDomain] = useState<Domain | null>(null);

    const fetchDomains = async () => {
        setLoading(true);
        try {
            const response = await domainService.getDomains();
            if (response.success) {
                setDomains(response.data);
            }
        } catch (error) {
            toast.error('Failed to fetch domains');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDomains();
    }, []);

    const handleDelete = async (id: string) => {
        if (confirm('Are you sure you want to delete this domain?')) {
            try {
                await domainService.deleteDomain(id);
                toast.success('Domain deleted successfully');
                fetchDomains();
            } catch (error) {
                console.error(error);
                toast.error('Failed to delete domain');
            }
        }
    };

    const handleEdit = (id: string) => {
        const domain = domains.find(d => d.id === id);
        if (domain) {
            setSelectedDomain(domain);
            setIsModalOpen(true);
        }
    };

    const handleAdd = () => {
        setSelectedDomain(null);
        setIsModalOpen(true);
    };

    const handleModalClose = () => {
        setIsModalOpen(false);
        setSelectedDomain(null);
    };

    const handleModalSuccess = () => {
        fetchDomains();
    };

    const columns = [
        { header: 'Name', accessor: 'name' },
        { header: 'Description', accessor: 'description' },
        { header: 'Status', accessor: 'is_active_display' },
    ];

    // Custom renderer for Status if needed, but Table component seems to take direct values. 
    // We might need to transform data for boolean.

    const tableData = domains.map(d => ({
        ...d,
        is_active_display: d.is_active ? 'Active' : 'Inactive'
    }));

    return (
        <div>
            <div className="flex justify-between items-center mb-6 mt-10">
                <h1 className="text-2xl font-bold text-gray-800">Domains</h1>
                <button
                    className="bg-skin-theme text-black px-4 py-2 rounded hover:bg-skin-theme-dark transition-colors"
                    onClick={handleAdd}
                >
                    Add Domain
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
                <DomainFormModal
                    isOpen={isModalOpen}
                    onClose={handleModalClose}
                    onSuccess={handleModalSuccess}
                    domainToEdit={selectedDomain}
                />
            )}
        </div>
    );
};
