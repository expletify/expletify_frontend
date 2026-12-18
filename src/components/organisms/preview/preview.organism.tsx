import { FormField } from '@types';
import React, { ReactNode } from 'react';
import { FaCheckCircle } from 'react-icons/fa';

interface PreviewProps {
  formData: { [key: string]: unknown };
  allKeys: FormField[];
}

function Preview({ formData, allKeys }: PreviewProps) {
  return (
    <table className="min-w-full divide-y divide-gray-200">
      <tbody className="bg-white divide-y divide-gray-200">
        {Object.keys(formData).map((key) => {
          const label = allKeys.find((x) => x.name === key)?.label ?? key;
          const value = formData[key];

          // Render based on the type of the value
          let displayValue: ReactNode;

          if (Array.isArray(value)) {
            displayValue = value.join(', '); // Join array elements into a comma-separated string
          } else if (typeof value === 'boolean') {
            displayValue = value ? 'Yes' : 'No'; // Render "Yes" for true, "No" for false
          } else if (typeof value === 'number' || typeof value === 'string') {
            displayValue = value.toString(); // Convert number or string to a string representation
          } else {
            displayValue = '-'; // Fallback for any other types
          }

          return (
            <tr key={key} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap text-md font-medium text-gray-900 flex items-center">
                <FaCheckCircle className="w-4 h-4 text-green-500 mr-2" />
                {label}
              </td>
              <td className="px-6 py-4 text-md text-gray-500">{displayValue}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export { Preview };
