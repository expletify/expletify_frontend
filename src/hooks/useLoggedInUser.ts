import { useMemo } from 'react';
import { tokenService } from '@services/token.service';
import { TokenPayload } from '@dto/token-payload';


const useLoggedInUser = (): TokenPayload => {
  const user = tokenService.getTokenPayload() as TokenPayload;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => user, [user?.id]);
};

export { useLoggedInUser };