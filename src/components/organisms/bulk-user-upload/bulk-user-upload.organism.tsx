import { Alert } from "@components/molecules/alert/alert.mol";
import { useEffect, useState } from "react";
import ExcelSelectPreview from "../excel-select-preview/excel-select-preview.organism";
import { Button } from "@components/atoms";
import { apiService } from "@services/api.service";

const BulkUserUpload = () => {
    const [showAlert, setShowAlert] = useState(false);
    const [fileData, setFileData] = useState<Record<string, string>[]>([]);
    const [uploadStatus, setUploadStatus] = useState<string>('');
    const [fileType, setFileType] = useState<string>(''); // New state for file type

    useEffect(() => {
        if (showAlert) {
            const timeoutId = setTimeout(() => {
                setShowAlert(false);
            }, 2000);
            return () => clearTimeout(timeoutId);
        }
    }, [showAlert]);
    
    const uploadBulkUsersBtn = async (): Promise<void> => {
        try {
            console.log("Uploaded Data : ", fileData);
            const uploadedData = fileData.map((row) => ({
                firstName: typeof row['Fname'] === 'string' ? row['Fname'].trim() : '',
                lastName: typeof row['Lname'] === 'string' ? row['Lname'].trim() : '',
                email: typeof row['Email'] === 'string' ? row['Email'].trim() : '',
                mobile: row['Mobile'] ? (typeof row['Mobile'] === 'string' ? row['Mobile'].trim() : String(row['Mobile'])) : null,
                gender: typeof row['Gender'] === 'string' ? row['Gender'].trim() : '',
                company: typeof row['Company'] === 'string' ? row['Company'].trim() : '',
                companyRole: typeof row['CompanyRole'] === 'string' ? row['CompanyRole'].trim() : '',
                password: typeof row['Password'] === 'string' ? row['Password'].trim() : ''
            }));
            console.log("UploadedData : ", uploadedData);
    
            // Call the API
            await apiService.post2('users/createBulk', uploadedData);
            setUploadStatus('Users uploaded successfully!');
            setShowAlert(true);
        } catch (error: any) {
            setUploadStatus(`Error while uploading users: ${error.message}`);
            console.log(`Error while uploading users: ${error.message}`);
            setShowAlert(true);
        }
    };

    return (
        <div>
            <div className="fixed top-0 left-1/2 transform -translate-x-1/2 w-1/2 max-w-md">
                {showAlert && (
                    <Alert type={uploadStatus.includes('Error') ? 'error' : 'success'}>
                        {uploadStatus}
                    </Alert>
                )}
            </div>

            <ExcelSelectPreview 
                onFileChange={(file: File, type: string): void => { // Updated to receive file type
                    console.log('File uploaded:', file);
                    setFileType(type); // Set the file type
                }} 
                setFileData={setFileData}
            />

            <Button onClick={uploadBulkUsersBtn} className='w-full mt-8' label="UPLOAD USERS"/>
        </div>
    );
}

export default BulkUserUpload;