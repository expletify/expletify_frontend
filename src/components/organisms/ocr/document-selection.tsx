import React from 'react';
import { Text } from '@components/atoms/text/text.atom';

interface DocumentType {
    id: string;
    name: string;
    icon: string;
    description: string;
    color: string;
}

interface DocumentSelectionProps {
    onSelect: (type: string) => void;
}

const documentTypes: DocumentType[] = [
    {
        id: 'aadhaar',
        name: 'aadhar_card',
        icon: '🆔',
        description: 'Indian biometric identity card',
        color: 'bg-orange-50 border-orange-200 hover:border-orange-400',
    },
    {
        id: 'pan',
        name: 'pan_card',
        icon: '💳',
        description: 'Permanent Account Number card',
        color: 'bg-blue-50 border-blue-200 hover:border-blue-400',
    },
    {
        id: 'dl',
        name: 'driving_license',
        icon: '🚗',
        description: 'Official driving permit',
        color: 'bg-green-50 border-green-200 hover:border-green-400',
    },
    {
        id: 'voter',
        name: 'voter_id',
        icon: '🗳️',
        description: 'Election commission identity card',
        color: 'bg-purple-50 border-purple-200 hover:border-purple-400',
    },
    {
        id: 'passport',
        name: 'Passport',
        icon: '✈️',
        description: 'International travel document',
        color: 'bg-indigo-50 border-indigo-200 hover:border-indigo-400',
    },
    {
        id: 'electricitybill',
        name: 'electricity_bill',
        icon: '⚡',
        description: 'Utility bill for address proof',
        color: 'bg-yellow-50 border-yellow-200 hover:border-yellow-400',
    },
];

export function DocumentSelection({ onSelect }: DocumentSelectionProps) {
    return (
        <div className="w-full">
            <div className="text-center mb-10">
                <h2 className="text-3xl font-bold text-gray-900 mb-4">Select Document Type</h2>
                <p className="text-gray-600 max-w-2xl mx-auto">
                    Choose the type of document you want to process. Our AI is optimized for these specific formats to provide the
                    highest accuracy.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {documentTypes.map((doc) => (
                    <div
                        key={doc.id}
                        onClick={() => onSelect(doc.id)}
                        className={`relative p-6 rounded-2xl border-2 cursor-pointer transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl ${doc.color}`}
                    >
                        <div className="flex items-start justify-between mb-4">
                            <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center text-3xl">
                                {doc.icon}
                            </div>
                            <div className="w-8 h-8 rounded-full bg-white bg-opacity-50 flex items-center justify-center group-hover:bg-blue-500 transition-colors">
                                <svg
                                    className="w-4 h-4 text-gray-400"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                </svg>
                            </div>
                        </div>

                        <Text size="large" weight="bold" className="text-gray-900 mb-2">
                            {doc.name}
                        </Text>
                        <Text size="small" className="text-gray-600">
                            {doc.description}
                        </Text>
                    </div>
                ))}
            </div>
        </div>
    );
}
