import { Gender } from '@utils/enums';

class UserResponseDTO {
  id!: string;

  firstName!: string;

  lastName!: string;

  gender?: Gender;

  dateOfBirth?: Date;

  email!: string;

  mobile!: string;

  company?: string;

  companyRole?: string;

  state?: string;

  city?: string;

  pincode?: string;

  accountType?: string;
}

export { UserResponseDTO };
