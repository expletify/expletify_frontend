import { apiService } from './api.service';
import { Form, CreateFormDto, UpdateFormDto } from '@dto/form.dto';

class FormService {
    private static instance: FormService;
    private readonly endpoint = 'forms'; // Assuming base URL handles prefix based on recent user changes

    public static getInstance(): FormService {
        if (!FormService.instance) {
            FormService.instance = new FormService();
        }
        return FormService.instance;
    }

    public async getForms(): Promise<{ success: boolean; data: Form[] }> {
        return await apiService.get<{ success: boolean; data: Form[] }>(this.endpoint);
    }

    public async createForm(data: CreateFormDto): Promise<{ success: boolean; data: Form }> {
        return await apiService.post2<CreateFormDto, { success: boolean; data: Form }>(this.endpoint, data);
    }

    public async updateForm(id: string, data: UpdateFormDto): Promise<{ success: boolean; data: Form }> {
        return await apiService.put2<UpdateFormDto, { success: boolean; data: Form }>(`${this.endpoint}/${id}`, data);
    }

    public async deleteForm(id: string): Promise<{ success: boolean; message: string }> {
        await apiService.delete(`${this.endpoint}/${id}`);
        return { success: true, message: 'Form deleted successfully' };
    }
}

export const formService = FormService.getInstance();
