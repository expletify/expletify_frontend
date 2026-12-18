import { TicketCategory, TicketPriority, TicketStatus } from '@utils/enums';
import { AuditResponseDTO } from './audit-response.dto';

export class TicketResponseDTO extends AuditResponseDTO {
 
public userId!: string;

public assignedToI?: string;

public subject!: string;

public description!: string;

public priority!: TicketPriority;

public status!: TicketStatus;

public category!: TicketCategory;

public comment?: string;
 
closedAt?: Date;
}