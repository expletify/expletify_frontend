import { apiService } from './api.service';
import { FormField, CreateFormFieldDto, UpdateFormFieldDto } from '@dto/form-detail.dto';

class FormFieldService {
    private static instance: FormFieldService;

    public static getInstance(): FormFieldService {
        if (!FormFieldService.instance) {
            FormFieldService.instance = new FormFieldService();
        }
        return FormFieldService.instance;
    }

    public async getFormFields(pageId: string): Promise<{ success: boolean; data: FormField[] }> {
        return await apiService.get<{ success: boolean; data: FormField[] }>(`forms/pages/${pageId}/fields`);
    }

    public async createFormField(data: CreateFormFieldDto): Promise<{ success: boolean; data: FormField }> {
        return await apiService.post2<CreateFormFieldDto, { success: boolean; data: FormField }>('forms/fields', data);
    }

    public async updateFormField(id: string, data: UpdateFormFieldDto): Promise<{ success: boolean; data: FormField }> {
        return await apiService.put2<UpdateFormFieldDto, { success: boolean; data: FormField }>(`forms/fields/${id}`, data);
    }

    public async deleteFormField(id: string): Promise<{ success: boolean; message: string }> {
        await apiService.delete(`forms/fields/${id}`);
        return { success: true, message: 'Field deleted successfully' };
    }
}

export const formFieldService = FormFieldService.getInstance();
