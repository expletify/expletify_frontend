// Form Page DTOs
export interface FormPage {
    id: string;
    form_id: string;
    page_number: number;
    title?: string;
    instruction?: string;
    formFields?: FormField[];
    createdAt?: string;
    updatedAt?: string;
}

export interface CreateFormPageDto {
    form_id: string;
    page_number: number;
    title?: string;
    instruction?: string;
}

export interface UpdateFormPageDto extends Partial<CreateFormPageDto> { }

// Field Option Mapping for radio/select fields
export interface FieldOptionMapping {
    extractedValue: string;
    targetSelector?: string;  // CSS selector to click directly, e.g. #gender1
    targetValue?: string;     // Value attribute to match, e.g. "M"
    targetText?: string;      // Option text to match (for select), e.g. "Maharashtra"
}

// Form Field DTOs
export interface FormField {
    id: string;
    form_id: string;
    form_page_id: string;
    label: string;
    ui_selector_id?: string;
    field_type: string; // text, radio, checkbox, select, date, etc.
    data_type?: string;
    is_required?: boolean;
    mapped_document_field_id?: string | null;
    mapped_document_field?: {
        id: string;
        field_key: string;
        document_type_id: string;
        document_type?: {
            id: string;
            key: string;
            name: string;
        };
    };
    manual_field_key?: string | null;
    field_options?: FieldOptionMapping[] | null;
    date_pattern?: string | null;
    createdAt?: string;
    updatedAt?: string;
}

export interface CreateFormFieldDto {
    form_id: string;
    form_page_id: string;
    label: string;
    ui_selector_id?: string;
    field_type: string;
    data_type?: string;
    is_required?: boolean;
    mapped_document_field_id?: string | null;
    manual_field_key?: string | null;
    field_options?: FieldOptionMapping[] | null;
    date_pattern?: string | null;
}

export interface UpdateFormFieldDto extends Partial<CreateFormFieldDto> { }

// Form Required Document DTOs
export interface FormRequiredDocument {
    id: string;
    form_id: string;
    document_type_id: string;
    is_mandatory: boolean;
    document_type?: {
        id: string;
        key: string;
        name: string;
    };
    createdAt?: string;
    updatedAt?: string;
}

export interface CreateFormRequiredDocumentDto {
    form_id: string;
    document_type_id: string;
    is_mandatory: boolean;
}

export interface UpdateFormRequiredDocumentDto {
    is_mandatory: boolean;
}
