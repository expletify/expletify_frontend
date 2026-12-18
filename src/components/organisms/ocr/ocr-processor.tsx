import React, { useState } from 'react';
import { apiService } from '@services/api.service';
import { toast } from 'react-hot-toast';
import { DocumentSelection } from './document-selection';

function OCRProcessor() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [ocrResult, setOcrResult] = useState<any>(null);
  const [processingStage, setProcessingStage] = useState<string>('');
  const [step, setStep] = useState<'selection' | 'upload'>('selection');
  const [documentType, setDocumentType] = useState<string>('');

  const handleDocumentSelect = (type: string) => {
    console.log(type);
    setDocumentType(type);
    setStep('upload');
  };

  const handleBackToSelection = () => {
    setStep('selection');
    setFile(null);
    setOcrResult(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
      setOcrResult(null);
    }
  };

  const simulateProcessingStages = async () => {
    const stages = [
      '📄 Uploading document...',
      '🔍 Analyzing document structure...',
      '✨ Enhancing image quality...',
      '📖 Extracting text content...',
      '🧠 Processing with AI...',
      '✅ Validating extracted data...',
      '🎉 Finalizing results...',
    ];

    for (const stage of stages) {
      setProcessingStage(stage);
      await new Promise((resolve) => setTimeout(resolve, 600 + Math.random() * 400));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please select a file first.');
      return;
    }

    try {
      setLoading(true);
      setOcrResult(null);

      // Simulate processing stages
      await simulateProcessingStages();

      const formData = new FormData();
      formData.append('file', file);
      formData.append('documentType', documentType);

      // Call backend API
      //const result = await apiService.post2<FormData, any>('/ocr/process', formData);

      const result = await apiService.post2<FormData, any>('gemini/process', formData);

      setOcrResult(result);
      setProcessingStage('completed');
      toast.success('OCR processed successfully!');
    } catch (error: any) {
      toast.error(`OCR failed: ${error.message}`);
      console.error('OCR error:', error);
      setProcessingStage('error');
    } finally {
      setLoading(false);
    }
  };

  function FieldCard({ title, value, confidence }: { title: string; value: string; confidence: number }) {
    return (
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-100 hover:shadow-md transition-all duration-300">
        <div className="flex justify-between items-start mb-2">
          <h4 className="font-semibold text-gray-700 text-sm capitalize">{title.replace(/([A-Z])/g, ' $1').trim()}</h4>
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium ${confidence >= 90
              ? 'bg-green-100 text-green-800'
              : confidence >= 70
                ? 'bg-yellow-100 text-yellow-800'
                : 'bg-red-100 text-red-800'
              }`}
          >
            {confidence}%
          </span>
        </div>
        <p className="text-gray-900 font-medium text-lg">{value}</p>
      </div>
    );
  }

  function ProcessingAnimation() {
    return (
      <div className="text-center py-8 space-y-6">
        <div className="relative mx-auto w-24 h-24">
          <div className="absolute inset-0 border-4 border-blue-200 rounded-full animate-ping"></div>
          <div className="absolute inset-2 border-4 border-blue-400 rounded-full animate-spin"></div>
          <div className="absolute inset-4 bg-blue-500 rounded-full animate-pulse"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-white font-bold text-sm">OCR</span>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-lg font-semibold text-gray-700">{processingStage}</p>
          <div className="w-64 mx-auto bg-gray-200 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-500 animate-pulse"
              style={{
                width: processingStage.includes('Uploading')
                  ? '15%'
                  : processingStage.includes('Analyzing')
                    ? '30%'
                    : processingStage.includes('Enhancing')
                      ? '45%'
                      : processingStage.includes('Extracting')
                        ? '60%'
                        : processingStage.includes('Processing')
                          ? '75%'
                          : processingStage.includes('Validating')
                            ? '90%'
                            : processingStage.includes('Finalizing')
                              ? '100%'
                              : '0%',
              }}
            ></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto mt-8 p-6">
      {/* Header */}
      {step !== 'selection' && (
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
            Smart OCR Processor
          </h1>
          <p className="text-gray-600 text-lg">
            Extract meaningful information from your documents with AI-powered OCR
          </p>
        </div>
      )}

      {step === 'selection' ? (
        <DocumentSelection onSelect={handleDocumentSelect} />
      ) : (
        /* Main Card */
        <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden">
          {/* Back Button */}
          <div className="p-4 border-b border-gray-100 bg-gray-50">
            <button
              onClick={handleBackToSelection}
              className="flex items-center text-gray-600 hover:text-blue-600 transition-colors"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to Selection
            </button>
          </div>

          {/* Upload Section */}
          <div className="p-8 border-b border-gray-100">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* File Upload Area */}
              <div className="border-2 border-dashed border-gray-300 rounded-2xl p-8 text-center hover:border-blue-400 transition-all duration-300 bg-gray-50 hover:bg-blue-50">
                <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 rounded-2xl flex items-center justify-center">
                  <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                    />
                  </svg>
                </div>
                <p className="text-gray-600 mb-2">
                  <span className="font-semibold text-blue-600">Click to upload</span> or drag and drop
                </p>
                <p className="text-sm text-gray-500 mb-4">Supports PDF, JPG, PNG (Max 10MB)</p>

                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleFileChange}
                  className="hidden"
                  id="file-upload"
                />
                <label
                  htmlFor="file-upload"
                  className="inline-block bg-white border border-gray-300 text-gray-700 px-6 py-3 rounded-xl font-medium hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  Choose File
                </label>

                {file && (
                  <div className="mt-4 p-3 bg-green-50 rounded-lg border border-green-200">
                    <p className="text-green-700 font-medium flex items-center justify-center">
                      <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                      Selected: {file.name}
                    </p>
                  </div>
                )}
              </div>

              {/* Process Button */}
              <button
                type="submit"
                disabled={loading || !file}
                className={`w-full py-4 px-6 rounded-2xl font-bold text-lg transition-all duration-300 ${loading || !file
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
                  }`}
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Processing Document...
                  </span>
                ) : (
                  '🚀 Process Document'
                )}
              </button>
            </form>
          </div>

          {/* Processing Animation */}
          {loading && <ProcessingAnimation />}

          {/* Results Section */}
          {ocrResult && !loading && (
            <div className="p-8 bg-gradient-to-br from-gray-50 to-blue-50">
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white rounded-2xl p-6 shadow-lg border border-green-200">
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center mr-4">
                      <span className="text-2xl">📄</span>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Document Type</p>
                      <p className="text-lg font-bold text-gray-900 capitalize">{ocrResult.documentType}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-lg border border-blue-200">
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center mr-4">
                      <span className="text-2xl">🎯</span>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Confidence Score</p>
                      <p className="text-lg font-bold text-gray-900">{ocrResult.confidence}%</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-lg border border-purple-200">
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-purple-100 rounded-2xl flex items-center justify-center mr-4">
                      <span className="text-2xl">⚡</span>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Processing Time</p>
                      <p className="text-lg font-bold text-gray-900">{ocrResult.processingTimeMs}ms</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Extracted Fields */}
              <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-4">
                  <h3 className="text-xl font-bold text-white flex items-center">
                    <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                    Extracted Information
                  </h3>
                </div>

                <div className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Object.entries(ocrResult.extractedFields).map(([key, value]: [string, any]) => (
                      <FieldCard key={key} title={key} value={value.value} confidence={value.confidence} />
                    ))}
                  </div>

                  {/* Raw Text Preview */}
                  <div className="mt-8">
                    <h4 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
                      <svg className="w-5 h-5 mr-2 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>
                      Raw Text Preview
                    </h4>
                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 max-h-48 overflow-y-auto">
                      <pre className="text-sm text-gray-700 whitespace-pre-wrap font-mono">{ocrResult.rawText}</pre>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export { OCRProcessor };
