import { InputFieldTypes } from '@components/atoms';

export interface DocumentField {
    id: string;
    document_type_id: string;
    field_key: string;
    description?: string;
    data_type: string;
    is_required: boolean;
    sequence?: number; // implied property if needed
    // Add other properties from backend model if any
}

export interface DocumentType {
    id: string;
    key: string;
    name: string;
    description?: string;
    model_name?: string; // e.g. gemini-1.5-flash
    system_instruction?: string;
    fields?: DocumentField[]; // Changed from documentFields to match backend model
    createdAt?: string;
    updatedAt?: string;
}

export interface CreateDocumentTypeDto {
    key: string;
    name: string;
    description?: string;
    model_name?: string;
    system_instruction?: string;
}

export interface UpdateDocumentTypeDto extends Partial<CreateDocumentTypeDto> { }

export interface CreateDocumentFieldDto {
    document_type_id: string; // usually passed in URL or body
    field_key: string;
    description?: string;
    data_type: string;
    is_required: boolean;
}

export interface UpdateDocumentFieldDto extends Partial<CreateDocumentFieldDto> { }
