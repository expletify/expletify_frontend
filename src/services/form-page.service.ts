import { apiService } from './api.service';
import { FormPage, CreateFormPageDto, UpdateFormPageDto } from '@dto/form-detail.dto';

class FormPageService {
    private static instance: FormPageService;

    public static getInstance(): FormPageService {
        if (!FormPageService.instance) {
            FormPageService.instance = new FormPageService();
        }
        return FormPageService.instance;
    }

    public async getFormPages(formId: string): Promise<{ success: boolean; data: FormPage[] }> {
        return await apiService.get<{ success: boolean; data: FormPage[] }>(`forms/${formId}/pages`);
    }

    public async createFormPage(data: CreateFormPageDto): Promise<{ success: boolean; data: FormPage }> {
        return await apiService.post2<CreateFormPageDto, { success: boolean; data: FormPage }>('forms/pages', data);
    }

    public async updateFormPage(id: string, data: UpdateFormPageDto): Promise<{ success: boolean; data: FormPage }> {
        return await apiService.put2<UpdateFormPageDto, { success: boolean; data: FormPage }>(`forms/pages/${id}`, data);
    }

    public async deleteFormPage(id: string): Promise<{ success: boolean; message: string }> {
        await apiService.delete(`forms/pages/${id}`);
        return { success: true, message: 'Page deleted successfully' };
    }
}

export const formPageService = FormPageService.getInstance();
