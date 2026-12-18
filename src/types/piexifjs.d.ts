declare module "piexifjs" {
    interface ImageIFDType {
        XResolution: number;
        YResolution: number;
        ResolutionUnit: number;
        [key: string]: number;
    }

    interface ExifObj {
        "0th"?: Record<number, any>;
        Exif?: Record<number, any>;
        GPS?: Record<number, any>;
        "1st"?: Record<number, any>;
        thumbnail?: string | null;
        [key: string]: any;
    }

    export const ImageIFD: ImageIFDType;
    export const ExifIFD: Record<string, number>;
    export const GPSIFD: Record<string, number>;

    export function dump(exifObj: ExifObj): string;
    export function insert(exifBytes: string, jpegData: string): string;
    export function load(jpegData: string): ExifObj;
    export function remove(jpegData: string): string;
}
