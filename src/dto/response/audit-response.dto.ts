import { BaseDTO } from '@dto/base.dto';
import { UserResponseDTO } from './user-response.dto';

class AuditResponseDTO extends BaseDTO {
  public isPublic?: boolean;

  public createdById?: string;

  public updatedById?: string;

  public createdBy?: UserResponseDTO;

  public updatedBy?: UserResponseDTO;

  creationAt?: Date;

  updatedOn?: Date;
}

export { AuditResponseDTO };
