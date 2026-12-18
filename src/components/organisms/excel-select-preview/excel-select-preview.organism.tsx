import { Button } from "@components/atoms";
import { Alert } from "@components/molecules/alert/alert.mol";
import Papa from "papaparse";
import { useEffect, useState } from "react";
import { Table, Column } from '../table/table.organism'; // Adjust the import path as necessary
import { FileInput } from '../../molecules/file-input/file-input.mol'; // Import the new FileInput component
import * as XLSX from 'xlsx'; // Import the xlsx library

// Define the props interface
interface ExcelSelectPreviewProps {
    onFileChange: (file: File, type: string) => void; // Update type to include file type
    setFileData: (data: Record<string, string>[]) => void; // New prop to set file data
}

const ExcelSelectPreview: React.FC<ExcelSelectPreviewProps> = ({ onFileChange, setFileData }) => {
    const [uploadStatus, setUploadStatus] = useState<string>('');
    const [showAlert, setShowAlert] = useState(false);
    const [fileData, setFileDataLocal] = useState<Record<string, string>[]>([]); // Initialize fileData
    const [columns, setColumns] = useState<Column[]>([]); // State to hold the columns for the table
    const [showPreview, setShowPreview] = useState<boolean>(true); // Default to true

    const handleFileChange = (file: File) => {
        console.log('Selected file:', file);
        const fileType = file.type.includes('sheet') ? 'xlsx' : 'csv'; // Determine file type
        onFileChange(file, fileType); // Pass file type to parent
        setUploadStatus('File selected. Ready to upload.');
        handleFileUpload(file);
    };

    const handleFileUpload = async (file: File) => {
        if (file) {
            setUploadStatus('uploading');
            const reader = new FileReader();
            reader.onload = () => {
                const fileContent = reader.result as string;
                let jsonData: Record<string, string>[]; // Change type to array of objects

                if (file.type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") {
                    // Handle .xlsx file
                    const workbook = XLSX.read(fileContent, { type: 'binary' });
                    const firstSheetName = workbook.SheetNames[0];
                    const worksheet = workbook.Sheets[firstSheetName];
                    jsonData = XLSX.utils.sheet_to_json<Record<string, string>>(worksheet); // Specify the type here
                } else {
                    // Handle .csv file
                    jsonData = convertFileDataToJson(fileContent);
                }

                setColumns(Object.keys(jsonData[0] || {}).map(key => ({
                    header: key,
                    accessor: key,
                    contentPosition: 'left'
                })));
                setFileDataLocal(jsonData); // Set local fileData here
                setFileData(jsonData); // Pass data to parent component
                console.log("Converted to json: ", jsonData);
                setUploadStatus('File uploaded successfully!'); // Update status on success
                setShowAlert(true);
            };
            reader.onerror = () => {
                setUploadStatus('Error reading file!');
                setShowAlert(true);
            };
            reader.readAsBinaryString(file); // Use readAsBinaryString for .xlsx files
        }
    };

    const convertFileDataToJson = (fileContent: string) => {
        const csvData = Papa.parse(fileContent, { header: true }).data;

        return csvData
            .map((row: any) => {
                const obj: Record<string, string> = {};
                Object.keys(row).forEach((key) => {
                    obj[key] = row[key];
                });
                return obj;
            })
            .filter((row) => {
                // Check if the row is not empty or does not contain only whitespace
                return Object.values(row).some(value => value.trim() !== '');
            });
    };

    useEffect(() => {
        if (showAlert) {
            const timeoutId = setTimeout(() => {
                setShowAlert(false);
            }, 2000);
            return () => clearTimeout(timeoutId);
        }
    }, [showAlert]);

    return (
        <div className="px-4">
            <div className="fixed top-0 left-1/2 transform -translate-x-1/2 w-1/2 max-w-md">
                {showAlert && (
                    <Alert type={uploadStatus.includes('Error') ? 'error' : 'success'}>
                        {uploadStatus}
                    </Alert>
                )}
            </div>
            <div className="flex justify-center mt-10">
                <FileInput
                    name="file"
                    accept=".csv, .xlsx"
                    onChangeFile={handleFileChange}
                    showPreview={true} // Allow preview by default
                />
            </div>

            {/* Render the Table if fileData is available and showPreview is true */}
            {showPreview && fileData.length > 0 && (
                <Table
                    data={fileData}
                    columns={columns}
                    keySelector="id" 
                    showIndex={false} 
                    classes={{wrapper: 'mt-10'}}
                />
            )}
        </div>
    );
}

export default ExcelSelectPreview;