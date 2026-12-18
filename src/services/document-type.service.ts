import { apiService } from './api.service';
import { DocumentType, CreateDocumentTypeDto, UpdateDocumentTypeDto, DocumentField, CreateDocumentFieldDto, UpdateDocumentFieldDto } from '@dto/document-type.dto';

class DocumentTypeService {
    private static instance: DocumentTypeService;
    private readonly endpoint = 'document-types';

    public static getInstance(): DocumentTypeService {
        if (!DocumentTypeService.instance) {
            DocumentTypeService.instance = new DocumentTypeService();
        }
        return DocumentTypeService.instance;
    }

    public async getDocumentTypes(): Promise<{ success: boolean; data: DocumentType[] }> {
        return await apiService.get<{ success: boolean; data: DocumentType[] }>(this.endpoint);
    }

    public async createDocumentType(data: CreateDocumentTypeDto): Promise<{ success: boolean; data: DocumentType }> {
        return await apiService.post2<CreateDocumentTypeDto, { success: boolean; data: DocumentType }>(this.endpoint, data);
    }

    public async updateDocumentType(id: string, data: UpdateDocumentTypeDto): Promise<{ success: boolean; data: DocumentType }> {
        return await apiService.put2<UpdateDocumentTypeDto, { success: boolean; data: DocumentType }>(`${this.endpoint}/${id}`, data);
    }

    public async deleteDocumentType(id: string): Promise<{ success: boolean; message: string }> {
        await apiService.delete(`${this.endpoint}/${id}`);
        return { success: true, message: 'Document Type deleted successfully' };
    }

    // Fields

    public async addDocumentField(data: CreateDocumentFieldDto): Promise<{ success: boolean; data: DocumentField }> {
        return await apiService.post2<CreateDocumentFieldDto, { success: boolean; data: DocumentField }>(`${this.endpoint}/fields`, data);
    }

    public async updateDocumentField(id: string, data: UpdateDocumentFieldDto): Promise<{ success: boolean; data: DocumentField }> {
        return await apiService.put2<UpdateDocumentFieldDto, { success: boolean; data: DocumentField }>(`${this.endpoint}/fields/${id}`, data);
    }

    public async deleteDocumentField(id: string): Promise<{ success: boolean; message: string }> {
        await apiService.delete(`${this.endpoint}/fields/${id}`);
        return { success: true, message: 'Field deleted successfully' };
    }
}

export const documentTypeService = DocumentTypeService.getInstance();
