import React, { useState, useRef } from 'react';
import { UploadCloud, X, Loader2 } from 'lucide-react';
import axios from 'axios';

export default function UploadModal({ isOpen, onClose, onUploadSuccess }) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
      setError('Please upload a valid CSV file.');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    setIsUploading(true);
    setError(null);

    try {
      const response = await axios.post('http://localhost:5000/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setIsUploading(false);
      onUploadSuccess();
      onClose();
    } catch (err) {
      setIsUploading(false);
      setError(err.response?.data?.error || 'Failed to upload file.');
    }
  };

  return (
    <div className="upload-overlay animate-fade-in">
      <div className="upload-modal">
        <div className="flex justify-between items-center">
          <h2 className="text-xl">Upload Sales Data</h2>
          <button onClick={onClose} className="btn-secondary" style={{ padding: '8px' }}>
            <X size={20} />
          </button>
        </div>

        <div
          className="drop-zone"
          onClick={() => fileInputRef.current?.click()}
        >
          {isUploading ? (
            <div className="flex flex-col items-center gap-4 text-accent">
              <Loader2 className="animate-spin" size={48} />
              <p>Uploading and Processing Data...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4">
              <UploadCloud size={48} className="text-secondary" />
              <p className="text-secondary">Click to browse or drag and drop your CSV file here</p>
              <p className="text-xs text-secondary">Max file size: 50MB (Supports 100k+ rows)</p>
            </div>
          )}
          <input
            type="file"
            ref={fileInputRef}
            accept=".csv, text/csv"
            style={{ display: 'none' }}
            onChange={handleFileChange}
            disabled={isUploading}
          />
        </div>

        {error && <p style={{ color: '#ef4444', marginTop: '12px', fontSize: '14px' }}>{error}</p>}
      </div>
    </div>
  );
}
