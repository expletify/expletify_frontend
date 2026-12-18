export interface Domain {
    id: string;
    name: string;
    description?: string;
    is_active: boolean;
    createdAt?: string;
    updatedAt?: string;
}

export interface CreateDomainDto {
    name: string;
    description?: string;
    is_active?: boolean;
}

export interface UpdateDomainDto extends Partial<CreateDomainDto> { }
