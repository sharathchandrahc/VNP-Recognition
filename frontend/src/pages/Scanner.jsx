import React, { useRef, useState, useCallback, useEffect } from 'react';
import Webcam from 'react-webcam';
import { createWorker } from 'tesseract.js';
import { ocrAPI } from '../utils/api';

const SCAN_INTERVAL = 2500;

export default function Scanner() {
  const webcamRef = useRef(null);
  const fileInputRef = useRef(null);
  const scanIntervalRef = useRef(null);
  const workerRef = useRef(null);

  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [detectedText, setDetectedText] = useState('');
  const [processing, setProcessing] = useState(false);
  const [ocrReady, setOcrReady] = useState(false);
  const [cameraError, setCameraError] = useState(false);
  const [manualPlate, setManualPlate] = useState('');

  useEffect(() => {
    const init = async () => {
      const worker = await createWorker('eng');
      await worker.setParameters({
        tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 -',
        tessedit_pageseg_mode: '7'
      });
      workerRef.current = worker;
      setOcrReady(true);
    };
    init();
    return () => {
      workerRef.current?.terminate();
      clearInterval(scanIntervalRef.current);
    };
  }, []);

  const processPlate = useCallback(async (rawText, snapshot) => {
    const cleaned = rawText.replace(/[^A-Z0-9]/g, '').trim();
    if (cleaned.length < 3) return;
    setDetectedText(cleaned);
    setProcessing(true);
    try {
      const res = await ocrAPI.scan({ plate_number: cleaned, snapshot_data: snapshot });
      setResult(res);
      setScanning(false);
      clearInterval(scanIntervalRef.current);
    } catch (e) {
      console.error(e);
    } finally {
      setProcessing(false);
    }
  }, []);

  const captureAndScan = useCallback(async () => {
    if (!webcamRef.current || !workerRef.current || processing) return;
    const imageSrc = webcamRef.current.getScreenshot();
    if (!imageSrc) return;
    setProcessing(true);
    try {
      const { data: { text } } = await workerRef.current.recognize(imageSrc);
      const cleaned = text.replace(/[^A-Z0-9 ]/gi, '').toUpperCase().trim();
      if (cleaned.length >= 3) {
        await processPlate(cleaned, imageSrc);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setProcessing(false);
    }
  }, [processing, processPlate]);

  const startScanning = () => {
    setResult(null);
    setDetectedText('');
    setScanning(true);
    scanIntervalRef.current = setInterval(captureAndScan, SCAN_INTERVAL);
  };

  const stopScanning = () => {
    setScanning(false);
    clearInterval(scanIntervalRef.current);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !workerRef.current) return;
    setProcessing(true);
    setResult(null);
    try {
      const url = URL.createObjectURL(file);
      const { data: { text } } = await workerRef.current.recognize(url);
      const cleaned = text.replace(/[^A-Z0-9 ]/gi, '').toUpperCase().trim();
      await processPlate(cleaned, null);
    } catch (e) {
      console.error(e);
    } finally {
      setProcessing(false);
    }
  };

  const handleManualSubmit = async () => {
    if (!manualPlate.trim()) return;
    await processPlate(manualPlate.toUpperCase(), null);
    setManualPlate('');
  };

  const reset = () => {
    setResult(null);
    setDetectedText('');
    stopScanning();
  };

  const isAuthorized = result?.status === 'authorized';

  return (
    <div className="scanner-page">
      {/* Result Overlay */}
      {result && (
        <div className={`result-overlay ${isAuthorized ? 'authorized' : 'denied'}`}>
          <div className="result-card">
            <div className="result-icon">{isAuthorized ? '✓' : '✗'}</div>
            <div className="result-status">{isAuthorized ? 'AUTHORIZED' : 'ACCESS DENIED'}</div>
            <div className="result-plate">{result.detected_plate}</div>
            {isAuthorized && result.vehicle && (
              <div className="result-details">
                {result.vehicle.owner_name && <div className="detail-row"><span>Owner</span><strong>{result.vehicle.owner_name}</strong></div>}
                {result.vehicle.house_number && <div className="detail-row"><span>Unit</span><strong>{result.vehicle.house_number}</strong></div>}
                {result.vehicle.mobile && <div className="detail-row"><span>Mobile</span><strong>{result.vehicle.mobile}</strong></div>}
                {result.vehicle.vehicle_type && <div className="detail-row"><span>Type</span><strong>{result.vehicle.vehicle_type}</strong></div>}
              </div>
            )}
            <button className="btn-reset" onClick={reset}>SCAN NEXT</button>
          </div>
        </div>
      )}

      {/* Camera */}
      <div className="camera-container">
        {!cameraError ? (
          <Webcam
            ref={webcamRef}
            screenshotFormat="image/jpeg"
            videoConstraints={{ facingMode: 'environment', width: 1280, height: 720 }}
            onUserMediaError={() => setCameraError(true)}
            className="camera-feed"
          />
        ) : (
          <div className="camera-placeholder">
            <div className="cam-icon">📷</div>
            <p>Camera unavailable</p>
            <p className="cam-sub">Use upload or manual entry below</p>
          </div>
        )}
        {scanning && (
          <div className="scan-overlay">
            <div className="scan-frame">
              <div className="corner tl" /><div className="corner tr" />
              <div className="corner bl" /><div className="corner br" />
              <div className={`scan-line ${processing ? 'active' : ''}`} />
            </div>
            <div className="scan-hint">
              {processing ? `Detecting... ${detectedText}` : 'Hold steady — scanning plate'}
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="controls">
        {!scanning ? (
          <button
            className="btn-scan"
            onClick={startScanning}
            disabled={!ocrReady}
          >
            {ocrReady ? '⬤  START SCAN' : 'Loading OCR...'}
          </button>
        ) : (
          <button className="btn-stop" onClick={stopScanning}>■  STOP</button>
        )}

        <div className="alt-controls">
          <button className="btn-alt" onClick={() => fileInputRef.current?.click()}>
            📁 Upload Image
          </button>
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileUpload} hidden />
        </div>

        <div className="manual-entry">
          <input
            type="text"
            placeholder="Enter plate manually..."
            value={manualPlate}
            onChange={e => setManualPlate(e.target.value.toUpperCase())}
            onKeyDown={e => e.key === 'Enter' && handleManualSubmit()}
            className="manual-input"
            maxLength={12}
          />
          <button className="btn-manual" onClick={handleManualSubmit} disabled={!manualPlate.trim()}>
            CHECK
          </button>
        </div>
      </div>
    </div>
  );
}
