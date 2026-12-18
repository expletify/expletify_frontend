import { apiService } from './api.service';
import { Domain, CreateDomainDto, UpdateDomainDto } from '@dto/domain.dto';

class DomainService {
    private static instance: DomainService;
    private readonly endpoint = 'domains';

    public static getInstance(): DomainService {
        if (!DomainService.instance) {
            DomainService.instance = new DomainService();
        }
        return DomainService.instance;
    }

    public async getDomains(): Promise<{ success: boolean; data: Domain[] }> {
        return await apiService.get<{ success: boolean; data: Domain[] }>(this.endpoint);
    }

    public async createDomain(data: CreateDomainDto): Promise<{ success: boolean; data: Domain }> {
        return await apiService.post2<CreateDomainDto, { success: boolean; data: Domain }>(this.endpoint, data);
    }

    public async updateDomain(id: string, data: UpdateDomainDto): Promise<{ success: boolean; data: Domain }> {
        return await apiService.put2<UpdateDomainDto, { success: boolean; data: Domain }>(`${this.endpoint}/${id}`, data);
    }

    public async deleteDomain(id: string): Promise<{ success: boolean; message: string }> {
        await apiService.delete(`${this.endpoint}/${id}`);
        return { success: true, message: 'Domain deleted successfully' };
    }
}

export const domainService = DomainService.getInstance();
