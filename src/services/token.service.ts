import { isExpired, decodeToken } from 'react-jwt';
import { localStorageService } from './local-storage.service';
import { StorageKeys } from '@utils/index';
import { TokenPayload } from '@dto/token-payload';

class TokenService {
  get isTokenExpired() {
    return isExpired;
  }

  private getTokenFromLocalStorage(): string | null {
    return localStorageService.getItem(StorageKeys.TOKEN);
  }

  public saveTokenInStorage(token: string): void {
    localStorageService.setItem(StorageKeys.TOKEN, token);
  }

  private decodeToken(token: string): TokenPayload | null {
    try {
      return decodeToken(token) as TokenPayload;
    } catch (error) {
      console.error('Failed to decode token', error);
      return null;
    }
  }

  public getTokenPayload(): TokenPayload | null {
    const token = this.getTokenFromLocalStorage();
    if (!token) return null;

    // Check if token is expired
    if (isExpired(token)) {
      this.removeTokenFromLocalStorage();
      return null;
    }

    return this.decodeToken(token);
  }

  public getValueFromToken(key: keyof TokenPayload): string | number | null | undefined {
    const payload = this.decodeToken(this.getTokenFromLocalStorage()!);
    return payload ? payload[key] : null;
  }

  public removeTokenFromLocalStorage(): void {
    localStorageService.removeItem(StorageKeys.TOKEN);
  }

}

export const tokenService = new TokenService();
