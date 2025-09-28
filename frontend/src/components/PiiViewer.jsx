import React from 'react';

const PiiViewer = ({
  document,
  piiToRedact,
  onPiiSelectionChange,
  redactionOptions,
  onRedactionOptionsChange,
  onDetect,
  onRedact,
  onSave,
  onVerify,
  onGetLogs,
  loadingAction
}) => {
  if (!document) {
    return (
      <div className="p-6 bg-white rounded-lg shadow-md h-full flex items-center justify-center">
        <p className="text-gray-500 text-xl">Please select a document to begin.</p>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-semibold mb-4 text-gray-800 break-all">
        Actions for: <span className="font-bold">{document.filename}</span>
      </h2>

      <div className="flex flex-wrap gap-4 mb-6 border-b pb-6">
        <button onClick={onDetect} disabled={loadingAction} className="btn-primary">
          {loadingAction === 'detect' ? 'Detecting...' : '1. Detect PII'}
        </button>
        <button onClick={onSave} disabled={loadingAction || document.detectedPii?.length === 0 || document.isSaved} className="btn-success">
          {document.isSaved ? 'Original Saved ✔' : (loadingAction === 'save' ? 'Saving...' : '2. Save & Log Original')}
        </button>
        <button onClick={onRedact} disabled={loadingAction || piiToRedact.size === 0} className="btn-danger">
          {loadingAction === 'redact' ? 'Redacting...' : `3. Redact Selected (${piiToRedact.size})`}
        </button>
        <button onClick={onVerify} disabled={loadingAction || !document.isSaved} className="btn-secondary">
          {loadingAction === 'verify' ? 'Verifying...' : 'Verify Original'}
        </button>
        <button onClick={onGetLogs} disabled={loadingAction || !document.isSaved} className="btn-secondary">
          {loadingAction === 'logs' ? 'Fetching...' : 'View Redaction History'}
        </button>
      </div>

      <div className="mb-6">
        <h3 className="text-xl font-semibold mb-3 text-gray-700">Redaction Options</h3>
        <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
          <div className="flex items-center gap-4">
            <span className="font-medium">Style:</span>
            <label className="flex items-center cursor-pointer">
              <input type="radio" name="mode" value="black" checked={redactionOptions.mode === 'black'} onChange={onRedactionOptionsChange} className="mr-2 h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300" />
              Black Out
            </label>
            <label className="flex items-center cursor-pointer">
              <input type="radio" name="mode" value="blur" checked={redactionOptions.mode === 'blur'} onChange={onRedactionOptionsChange} className="mr-2 h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300" />
              Blur
            </label>
          </div>
          <div className="border-t sm:border-t-0 sm:border-l pt-4 sm:pt-0 sm:pl-4 mt-4 sm:mt-0">
            <label className="flex items-center cursor-pointer">
              <input type="checkbox" name="partial" checked={redactionOptions.partial} onChange={onRedactionOptionsChange} className="mr-3 h-5 w-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
              <span className="font-medium">Use Partial Redaction</span>
            </label>
          </div>
        </div>
      </div>
      
      <div>
        <h3 className="text-xl font-semibold mb-3 text-gray-700">Select PII to Redact On-the-Go</h3>
        {document.detectedPii && document.detectedPii.length > 0 ? (
          <div className="space-y-2 max-h-80 overflow-y-auto pr-2">
            {document.detectedPii.map((pii, index) => (
              <label key={index} className="flex items-center bg-gray-50 p-3 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
                <input type="checkbox" checked={piiToRedact.has(index)} onChange={() => onPiiSelectionChange(index)} className="mr-4 h-5 w-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                <span className="flex-grow">
                  <strong className="text-indigo-700 font-semibold w-24">{pii.label}:</strong>
                  <span className="text-gray-800 ml-2">{pii.text}</span>
                </span>
              </label>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No PII has been detected. Click "Detect PII" to start.</p>
        )}
      </div>
    </div>
  );
};

export default PiiViewer;