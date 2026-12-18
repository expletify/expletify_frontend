/* eslint-disable @typescript-eslint/no-explicit-any */
import { SearchCriteria } from "@dto/request";
import { FormField } from "@types";
import { MatchOn, Operator } from "@utils/enums";

function tryParseJson<T>(jsonString: string): T | null {
    try {
        return JSON.parse(jsonString) as T;
    } catch {
        // If parsing fails, return null
        return null;
    }
}

// Utility function to convert enum to array of objects with a default option
const getOptionsFromEnum = <T extends Record<string, string>>(enumObj: T): { label: string; value: string }[] => {
    const entries = Object.entries(enumObj);

    return [
        ...entries.map(([, value]) => ({
            label: value as string, // Capitalize the key
            value: value as string // Ensure value is treated as string
        }))
    ];
};

function throttle<T extends (...args: any[]) => void>(func: T, limit: number): T {
    let lastFunc: NodeJS.Timeout | null = null;
    let lastRan: number | null = null;

    return function (this: any, ...args: Parameters<T>): void {
        const context = this;
        if (lastRan == null) {
            func.apply(context, args);
            lastRan = Date.now();
        } else {
            if (lastFunc) {
                clearTimeout(lastFunc);
            }
            lastFunc = setTimeout(() => {
                if (Date.now() - lastRan! >= limit) {
                    func.apply(context, args);
                    lastRan = Date.now();
                }
            }, limit - (Date.now() - lastRan!));
        }
    } as T;
}

function buildSearchCriteria<TREQ>(
    formData: Record<string, any>, // Adjust to match formData structure
    formConfig: FormField[]
): SearchCriteria<TREQ>[] {
    return formConfig
        .filter(field => formData[field.name] !== undefined && formData[field.name] !== '')
        .map(field => {
            const value: string | number | undefined = formData[field.name];

            // Convert boolean and Date values to strings if needed

            // Ensure value is of type string or number, not undefined
            if (value === undefined || value === '') {
                return null; // or use a default value if necessary
            }

            return {
                field: field.name as keyof TREQ,
                operator: Operator.OR,
                matchOn: MatchOn.LIKE,
                value: value as string | number, // Type assertion
            };
        })
        .filter((criteria): criteria is SearchCriteria<TREQ> => criteria !== null); // Remove null entries
}

function formatTime(minutes: number): string {
    // Convert minutes to seconds
    const totalSeconds = minutes * 60;

    // Calculate hours, minutes, and seconds
    const hours = Math.floor(totalSeconds / 3600);
    const remainingSecondsAfterHours = totalSeconds % 3600;
    const minutesPart = Math.floor(remainingSecondsAfterHours / 60);
    const seconds = remainingSecondsAfterHours % 60;

    // Format each part to ensure two digits
    const formattedHours = String(hours).padStart(2, '0');
    const formattedMinutes = String(minutesPart).padStart(2, '0');
    const formattedSeconds = String(seconds).padStart(2, '0');

    return `${formattedHours}:${formattedMinutes}:${formattedSeconds}`;
}

function formatReadableTime(minutes: number): string {
    // Convert minutes to seconds
    const totalSeconds = minutes * 60;

    // Calculate hours, minutes, and seconds
    const hours = Math.floor(totalSeconds / 3600);
    const remainingSecondsAfterHours = totalSeconds % 3600;
    const minutesPart = Math.floor(remainingSecondsAfterHours / 60);

    // Build the time string
    let timeString = '';

    if (hours > 0) {
        timeString += `${hours}h `;
    }
    if (minutesPart > 0 || hours > 0) { // Include minutes if there's any hour or if minutes are non-zero
        timeString += `${minutesPart}m `;
    }

    return timeString.trim();
}

function getInitials(fullName: string): string {
    // Split the full name into parts
    const nameParts = fullName.trim().split(/\s+/);
    
    // Extract the first letter of each part and convert to uppercase
    const initials = nameParts
      .map(part => part.charAt(0).toUpperCase())
      .join('');
  
    return initials;
  }

export { getOptionsFromEnum, throttle, buildSearchCriteria, formatTime, formatReadableTime, getInitials, tryParseJson }