import { apiService } from './api.service';
import { FormRequiredDocument, CreateFormRequiredDocumentDto, UpdateFormRequiredDocumentDto } from '@dto/form-detail.dto';

class FormRequiredDocumentService {
    private static instance: FormRequiredDocumentService;

    public static getInstance(): FormRequiredDocumentService {
        if (!FormRequiredDocumentService.instance) {
            FormRequiredDocumentService.instance = new FormRequiredDocumentService();
        }
        return FormRequiredDocumentService.instance;
    }

    public async getFormRequiredDocuments(formId: string): Promise<{ success: boolean; data: FormRequiredDocument[] }> {
        return await apiService.get<{ success: boolean; data: FormRequiredDocument[] }>(`forms/${formId}/required-documents`);
    }

    public async createFormRequiredDocument(data: CreateFormRequiredDocumentDto): Promise<{ success: boolean; data: FormRequiredDocument }> {
        return await apiService.post2<CreateFormRequiredDocumentDto, { success: boolean; data: FormRequiredDocument }>('forms/required-documents', data);
    }

    public async updateFormRequiredDocument(id: string, data: UpdateFormRequiredDocumentDto): Promise<{ success: boolean; data: FormRequiredDocument }> {
        return await apiService.put2<UpdateFormRequiredDocumentDto, { success: boolean; data: FormRequiredDocument }>(`forms/required-documents/${id}`, data);
    }

    public async deleteFormRequiredDocument(id: string): Promise<{ success: boolean; message: string }> {
        await apiService.delete(`forms/required-documents/${id}`);
        return { success: true, message: 'Required document deleted successfully' };
    }
}

export const formRequiredDocumentService = FormRequiredDocumentService.getInstance();
