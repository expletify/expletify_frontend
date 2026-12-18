
export interface Form {
    id: string;
    domain_id: string;
    name: string;
    description?: string;
    is_active: boolean;
    createdAt?: string;
    updatedAt?: string;
    // Relationships can be added here if included in response
    formPages?: FormPage[];
    formRequiredDocuments?: FormRequiredDocument[];
}

export interface CreateFormDto {
    domain_id: string;
    name: string;
    description?: string;
    is_active?: boolean;
}

export interface UpdateFormDto extends Partial<CreateFormDto> { }

export interface FormPage {
    id: string;
    form_id: string;
    page_number: number;
    title?: string;
    instruction?: string;
    formFields?: FormField[];
}

export interface FormField {
    id: string;
    form_id: string;
    form_page_id: string;
    label: string;
    field_type: string; // text, select, checkbox, etc.
    data_type: string; // string, number, etc.
    is_required: boolean;
    ui_selector_id?: string;
    mapped_document_field_id?: string;
    // ...
}

export interface FormRequiredDocument {
    id: string;
    form_id: string;
    document_type_id: string;
    is_mandatory: boolean;
}
