import { BaseDTO } from "@dto/base.dto";

class PagedResponseDTO<T> extends BaseDTO {
    data!: T[];         
    totalItems!: number;
    currentPage!: number;      
    totalPages!: number;  
    pageSize!: number;          
  }

  export { PagedResponseDTO };
