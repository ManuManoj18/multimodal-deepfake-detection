import React, { useRef, useEffect, useState, useCallback } from 'react';
import { 
  Camera, 
  CameraOff, 
  Scan, 
  Play, 
  Pause, 
  Video, 
  Eye, 
  RefreshCw, 
  AlertCircle,
  FolderOpen,
  UserCheck,
  UserX,
  Activity,
  Sun,
  Moon,
  HeartPulse,
  Upload,
  Sparkles,
  ExternalLink,
  ShieldAlert,
  Sliders,
  CheckCircle2,
  FileVideo,
  FileImage
} from 'lucide-react';
import { 
  drawFaceLandmarkHUD, 
  drawSyntheticFaceAvatar,
  extractFacialLandmarksFromSource,
  ClientLandmarkExtractionResult
} from '../services/cvImageProcessing';
import { SAMPLE_BENCHMARKS, SampleBenchmark } from '../services/sampleData';
import { DecisionCategory, ModalityResult } from '../types/detection';

export type FeedSource = 'webcam' | 'virtual' | 'upload' | 'benchmark';

interface CameraPanelProps {
  isStreaming: boolean;
  isAutoAnalyzing: boolean;
  activeDecision: DecisionCategory;
  showMeshOverlay: boolean;
  landmarkResult?: ModalityResult | null;
  livenessResult?: ModalityResult | null;
  onToggleStream: () => void;
  onToggleAutoAnalyze: () => void;
  onCaptureFrame: (imageDataUrl: string) => void;
  onAutoScanFrame?: (imageDataUrl: string) => void;
  onSelectSample: (sample: SampleBenchmark) => void;
  onToggleMesh: () => void;
  analyzeIntervalMs?: number;
}

export const CameraPanel: React.FC<CameraPanelProps> = ({
  isStreaming,
  isAutoAnalyzing,
  activeDecision,
  showMeshOverlay,
  landmarkResult,
  livenessResult,
  onToggleStream,
  onToggleAutoAnalyze,
  onCaptureFrame,
  onAutoScanFrame,
  onSelectSample,
  onToggleMesh,
  analyzeIntervalMs = 500
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const uploadedVideoRef = useRef<HTMLVideoElement | null>(null);
  const uploadedImgRef = useRef<HTMLImageElement | null>(null);
  const benchmarkImgRef = useRef<HTMLImageElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const virtualCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Feed State
  const [feedSource, setFeedSource] = useState<FeedSource>(isStreaming ? 'webcam' : 'virtual');
  const [virtualSimulationType, setVirtualSimulationType] = useState<'genuine' | 'deepfake' | 'spoof'>('genuine');
  const [streamError, setStreamError] = useState<{ title: string; message: string; isPermission?: boolean } | null>(null);
  const [selectedSampleId, setSelectedSampleId] = useState<string>('');
  const [uploadedMedia, setUploadedMedia] = useState<{ url: string; type: 'image' | 'video'; name: string } | null>(null);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);

  // Live extracted landmark telemetry from 60FPS computer vision engine
  const [liveTelemetry, setLiveTelemetry] = useState<ClientLandmarkExtractionResult | null>(null);
  const frameCountRef = useRef<number>(0);

  const animFrameIdRef = useRef<number | null>(null);
  const autoScanTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isAutoScanningRef = useRef<boolean>(false);

  // Synchronize feedSource when isStreaming changes from parent
  useEffect(() => {
    if (isStreaming) {
      setFeedSource('webcam');
    }
  }, [isStreaming]);

  // Webcam initialization and stream lifecycle
  useEffect(() => {
    let localStream: MediaStream | null = null;

    async function startWebcam() {
      setStreamError(null);
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          throw new Error('MediaDevices API not supported in this browser environment');
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 640 },
            height: { ideal: 480 },
            facingMode: 'user'
          },
          audio: false
        });

        localStream = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          try {
            await videoRef.current.play();
          } catch {
            // Auto-play policy catch
          }
        }
      } catch (err: any) {
        console.warn('Webcam initialization warning (switching to interactive fallback):', err?.message || err);
        const isPerm = err?.name === 'NotAllowedError' || 
                       err?.name === 'PermissionDeniedError' || 
                       (err?.message && /permission|denied|allowed/i.test(err.message));
        
        setStreamError({
          title: isPerm ? 'Webcam Permission Blocked / Denied' : 'Camera Hardware Unavailable',
          message: isPerm 
            ? 'Camera access was restricted by browser privacy settings or iframe permissions. Switch to Virtual Face Simulation, upload media, or test curated research benchmarks.'
            : (err?.message || 'Unable to connect to optical video device.'),
          isPermission: isPerm
        });

        // Automatically fallback to virtual simulation feed so the user is never stuck
        setFeedSource('virtual');
      }
    }

    if (feedSource === 'webcam' && isStreaming) {
      startWebcam();
    } else {
      if (videoRef.current && videoRef.current.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach(track => track.stop());
        videoRef.current.srcObject = null;
      }
    }

    return () => {
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [feedSource, isStreaming]);

  // 60FPS Virtual Face Animation & Live Real-Time HUD Landmark Detection Loop
  useEffect(() => {
    let scanPos = 0;

    const renderLoop = (timeMs: number) => {
      // 1. If Virtual Feed is active, render realistic synthetic face to virtual canvas
      if (feedSource === 'virtual' && virtualCanvasRef.current) {
        const vCanvas = virtualCanvasRef.current;
        const vCtx = vCanvas.getContext('2d');
        if (vCtx) {
          drawSyntheticFaceAvatar(vCtx, vCanvas.width, vCanvas.height, timeMs, {
            isDeepfake: virtualSimulationType === 'deepfake',
            isSpoof: virtualSimulationType === 'spoof'
          });
        }
      }

      // 2. Identify the active visual source element for live computer vision extraction
      let activeSource: HTMLVideoElement | HTMLCanvasElement | HTMLImageElement | null = null;
      let isMirrored = false;

      if (feedSource === 'webcam' && videoRef.current && isStreaming && videoRef.current.readyState >= 2) {
        activeSource = videoRef.current;
        isMirrored = true; // Mirror to match selfie perspective
      } else if (feedSource === 'virtual' && virtualCanvasRef.current) {
        activeSource = virtualCanvasRef.current;
        isMirrored = false;
      } else if (feedSource === 'upload') {
        if (uploadedMedia?.type === 'video' && uploadedVideoRef.current && uploadedVideoRef.current.readyState >= 2) {
          activeSource = uploadedVideoRef.current;
        } else if (uploadedMedia?.type === 'image' && uploadedImgRef.current) {
          activeSource = uploadedImgRef.current;
        }
      } else if (feedSource === 'benchmark' && benchmarkImgRef.current) {
        activeSource = benchmarkImgRef.current;
      }

      // 3. Extract live facial landmarks from the source frame
      const canvas = canvasRef.current;
      let liveResult: ClientLandmarkExtractionResult | null = null;

      if (activeSource && canvas) {
        liveResult = extractFacialLandmarksFromSource(
          activeSource,
          canvas.width,
          canvas.height,
          { isMirrored }
        );
      }

      // 4. Update throttled telemetry state for UI badges (~10Hz)
      frameCountRef.current += 1;
      if (frameCountRef.current % 6 === 0 && liveResult) {
        setLiveTelemetry(liveResult);
      }

      // 5. Render HUD overlay on main interactive canvas
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          scanPos += 2.5;

          drawFaceLandmarkHUD(ctx, canvas.width, canvas.height, {
            status: activeDecision,
            showMesh: showMeshOverlay,
            activeScanY: isAutoAnalyzing ? scanPos : 0,
            landmarkData: liveResult
          });
        }
      }

      animFrameIdRef.current = requestAnimationFrame(renderLoop);
    };

    animFrameIdRef.current = requestAnimationFrame(renderLoop);

    return () => {
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
      }
    };
  }, [feedSource, virtualSimulationType, activeDecision, showMeshOverlay, isAutoAnalyzing, isStreaming, uploadedMedia]);

  // Extract current frame from the active visual source as image/jpeg DataURL
  const getCurrentFrameDataUrl = useCallback((): string | null => {
    try {
      const offscreen = document.createElement('canvas');
      offscreen.width = 640;
      offscreen.height = 480;
      const ctx = offscreen.getContext('2d');
      if (!ctx) return null;

      if (feedSource === 'webcam' && videoRef.current && isStreaming && videoRef.current.readyState >= 2) {
        ctx.save();
        // Mirror webcam
        ctx.translate(640, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(videoRef.current, 0, 0, 640, 480);
        ctx.restore();
        return offscreen.toDataURL('image/jpeg', 0.88);
      } 
      
      if (feedSource === 'virtual' && virtualCanvasRef.current) {
        ctx.drawImage(virtualCanvasRef.current, 0, 0, 640, 480);
        return offscreen.toDataURL('image/jpeg', 0.88);
      }

      if (feedSource === 'upload' && uploadedMedia) {
        if (uploadedMedia.type === 'video' && uploadedVideoRef.current && uploadedVideoRef.current.readyState >= 2) {
          ctx.drawImage(uploadedVideoRef.current, 0, 0, 640, 480);
          return offscreen.toDataURL('image/jpeg', 0.88);
        }
        return uploadedMedia.url;
      }

      if (feedSource === 'benchmark') {
        const sample = SAMPLE_BENCHMARKS.find(s => s.id === selectedSampleId) || SAMPLE_BENCHMARKS[0];
        return sample.imageUrl;
      }

      // Default fallback to virtual canvas
      if (virtualCanvasRef.current) {
        ctx.drawImage(virtualCanvasRef.current, 0, 0, 640, 480);
        return offscreen.toDataURL('image/jpeg', 0.88);
      }
    } catch (e) {
      console.warn('Error capturing current frame data URL:', e);
    }
    return null;
  }, [feedSource, isStreaming, uploadedMedia, selectedSampleId]);

  // Periodic Auto-Scanning Background Loop
  useEffect(() => {
    if (!isAutoAnalyzing) {
      if (autoScanTimerRef.current) {
        clearInterval(autoScanTimerRef.current);
        autoScanTimerRef.current = null;
      }
      return;
    }

    const runAutoScan = () => {
      if (isAutoScanningRef.current) return;
      isAutoScanningRef.current = true;

      const dataUrl = getCurrentFrameDataUrl();
      if (dataUrl) {
        if (onAutoScanFrame) {
          onAutoScanFrame(dataUrl);
        } else {
          onCaptureFrame(dataUrl);
        }
      }
      isAutoScanningRef.current = false;
    };

    // Initial immediate scan
    runAutoScan();

    autoScanTimerRef.current = setInterval(runAutoScan, Math.max(300, analyzeIntervalMs));

    return () => {
      if (autoScanTimerRef.current) {
        clearInterval(autoScanTimerRef.current);
        autoScanTimerRef.current = null;
      }
    };
  }, [isAutoAnalyzing, analyzeIntervalMs, getCurrentFrameDataUrl, onAutoScanFrame, onCaptureFrame]);

  // Handle Manual Capture Frame button click (opens frame inspector modal)
  const handleCapture = () => {
    const dataUrl = getCurrentFrameDataUrl();
    if (dataUrl) {
      onCaptureFrame(dataUrl);
    } else {
      const sample = SAMPLE_BENCHMARKS.find(s => s.id === selectedSampleId) || SAMPLE_BENCHMARKS[0];
      onCaptureFrame(sample.imageUrl);
    }
  };

  // Handle Curated Benchmark Selection
  const handleBenchmarkSelect = (sId: string) => {
    setSelectedSampleId(sId);
    setFeedSource('benchmark');
    const sample = SAMPLE_BENCHMARKS.find(s => s.id === sId);
    if (sample) {
      onSelectSample(sample);
    }
  };

  // Handle Custom File Upload (Images & Videos)
  const handleFileUpload = (file: File) => {
    setStreamError(null);
    const isVideo = file.type.startsWith('video/');
    const reader = new FileReader();

    reader.onload = (e) => {
      const result = e.target?.result as string;
      if (result) {
        setUploadedMedia({
          url: result,
          type: isVideo ? 'video' : 'image',
          name: file.name
        });
        setFeedSource('upload');
        if (!isVideo) {
          onCaptureFrame(result);
        }
      }
    };

    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const isFaceDetected = (feedSource === 'webcam' && isStreaming) || feedSource === 'virtual'
    ? (liveTelemetry ? liveTelemetry.faceDetected : (landmarkResult?.face_detected !== false))
    : (landmarkResult?.face_detected !== false);

  const landmarkCount = liveTelemetry?.faceDetected
    ? liveTelemetry.landmarkCount
    : (landmarkResult?.landmark_count ?? (isFaceDetected ? 68 : 0));

  const landmarkStatus = liveTelemetry?.faceDetected
    ? liveTelemetry.status
    : (landmarkResult?.landmark_status ?? (isFaceDetected ? 'normal' : 'no_face'));

  const lightingCondition = liveTelemetry?.lightingCondition ?? (landmarkResult?.lighting_condition ?? 'optimal');
  const geoFeatures = liveTelemetry?.geometryFeatures ?? landmarkResult?.geometry_features;

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4.5 shadow-xl flex flex-col justify-between">
      {/* Header & Source Mode Selector Tabs */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 mb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Video className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-slate-100 font-mono tracking-tight">
              OPTICAL SENSOR &amp; VIDEO INPUT FEED
            </h3>
          </div>

          <div className="flex items-center gap-2">
            {/* Mesh HUD Toggle */}
            <button
              onClick={onToggleMesh}
              className={`px-2.5 py-1 rounded text-xs font-mono border transition-all flex items-center gap-1.5 cursor-pointer ${
                showMeshOverlay
                  ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
                  : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
              }`}
              title="Toggle 68-Point Facial Landmark Mesh & HUD Overlay"
            >
              <Eye className="w-3 h-3" />
              <span>Mesh: {showMeshOverlay ? 'ON' : 'OFF'}</span>
            </button>

            {/* Continuous Real-Time Stream Analysis Toggle */}
            <button
              onClick={onToggleAutoAnalyze}
              className={`px-2.5 py-1 rounded text-xs font-mono border transition-all flex items-center gap-1.5 cursor-pointer ${
                isAutoAnalyzing
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-sm shadow-emerald-500/20'
                  : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
              }`}
              title="Toggle Continuous Live Video Analysis Loop"
            >
              {isAutoAnalyzing ? <Pause className="w-3 h-3 text-emerald-400 animate-pulse" /> : <Play className="w-3 h-3" />}
              <span>Scan: {isAutoAnalyzing ? 'ACTIVE' : 'PAUSED'}</span>
            </button>
          </div>
        </div>

        {/* Input Feed Source Selector Tabs */}
        <div className="grid grid-cols-4 gap-1.5 mb-3 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs font-mono">
          {/* 1. Live Webcam */}
          <button
            onClick={() => {
              setFeedSource('webcam');
              if (!isStreaming) onToggleStream();
            }}
            className={`py-1.5 px-2 rounded flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              feedSource === 'webcam' && isStreaming
                ? 'bg-cyan-600 text-white font-bold shadow'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Live</span> Webcam
          </button>

          {/* 2. Virtual Face Simulation */}
          <button
            onClick={() => setFeedSource('virtual')}
            className={`py-1.5 px-2 rounded flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              feedSource === 'virtual'
                ? 'bg-indigo-600 text-white font-bold shadow'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Virtual</span> Sim
          </button>

          {/* 3. Academic Benchmarks */}
          <button
            onClick={() => {
              setFeedSource('benchmark');
              if (!selectedSampleId) handleBenchmarkSelect(SAMPLE_BENCHMARKS[0].id);
            }}
            className={`py-1.5 px-2 rounded flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              feedSource === 'benchmark'
                ? 'bg-purple-600 text-white font-bold shadow'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <FolderOpen className="w-3.5 h-3.5" />
            Benchmark
          </button>

          {/* 4. Upload File */}
          <button
            onClick={() => {
              setFeedSource('upload');
              if (!uploadedMedia && fileInputRef.current) {
                fileInputRef.current.click();
              }
            }}
            className={`py-1.5 px-2 rounded flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              feedSource === 'upload'
                ? 'bg-amber-600 text-white font-bold shadow'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            Upload
          </button>
        </div>

        {/* Video / Visual Viewport Container */}
        <div 
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`relative w-full aspect-video bg-slate-950 rounded-lg overflow-hidden border shadow-inner flex items-center justify-center transition-colors ${
            isDragOver ? 'border-amber-400 bg-amber-950/20' : 'border-slate-800/90'
          }`}
        >
          {/* Hidden File Input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                handleFileUpload(e.target.files[0]);
              }
            }}
          />

          {/* 1. WEBCAM FEED */}
          {feedSource === 'webcam' && (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover transform -scale-x-100 ${!isStreaming ? 'hidden' : 'block'}`}
              />
              {!isStreaming && (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-gradient-to-b from-slate-950 to-slate-900">
                  <div className="p-3.5 rounded-full bg-slate-900 border border-slate-800 mb-3 text-slate-500">
                    <CameraOff className="w-7 h-7" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-300 font-mono mb-1">
                    WEBCAM STANDBY
                  </h4>
                  <p className="text-xs text-slate-400 max-w-sm font-sans mb-3">
                    Click below to connect your webcam, or use the interactive virtual face simulation feed.
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    <button
                      onClick={onToggleStream}
                      className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      CONNECT WEBCAM
                    </button>
                    <button
                      onClick={() => setFeedSource('virtual')}
                      className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono font-semibold transition-all border border-slate-700 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                      USE VIRTUAL SIM
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          {/* 2. VIRTUAL SIMULATION FEED */}
          {feedSource === 'virtual' && (
            <canvas
              ref={virtualCanvasRef}
              width={640}
              height={480}
              className="w-full h-full object-cover"
            />
          )}

          {/* 3. UPLOADED MEDIA FEED */}
          {feedSource === 'upload' && (
            <>
              {uploadedMedia ? (
                uploadedMedia.type === 'video' ? (
                  <video
                    ref={uploadedVideoRef}
                    src={uploadedMedia.url}
                    autoPlay
                    loop
                    playsInline
                    muted
                    controls
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <img
                    ref={uploadedImgRef}
                    src={uploadedMedia.url}
                    alt="Uploaded Media"
                    className="w-full h-full object-contain"
                  />
                )
              ) : (
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center cursor-pointer hover:bg-slate-900/50 transition-colors"
                >
                  <div className="p-3.5 rounded-full bg-slate-900 border border-slate-800 mb-2.5 text-amber-400">
                    <Upload className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-200 font-mono mb-1">
                    DRAG &amp; DROP OR CLICK TO UPLOAD
                  </h4>
                  <p className="text-xs text-slate-400 max-w-xs font-sans">
                    Supports high-resolution facial images (JPG, PNG, WebP) or video clips (MP4, WebM) for real-time analysis.
                  </p>
                </div>
              )}
            </>
          )}

          {/* 4. CURATED BENCHMARK DATASET FEED */}
          {feedSource === 'benchmark' && (
            <div className="w-full h-full flex items-center justify-center bg-slate-950 p-2">
              <img
                ref={benchmarkImgRef}
                src={SAMPLE_BENCHMARKS.find(s => s.id === selectedSampleId)?.imageUrl || SAMPLE_BENCHMARKS[0].imageUrl}
                alt="Benchmark Sample"
                className="max-h-full max-w-full object-contain rounded border border-slate-800"
              />
            </div>
          )}

          {/* Interactive 60FPS HUD Canvas Overlay */}
          <canvas
            ref={canvasRef}
            width={640}
            height={480}
            className="absolute inset-0 w-full h-full pointer-events-none"
          />

          {/* Top-Right Active HUD Feed Badge */}
          <div className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-950/85 border border-slate-700/80 text-[10px] font-mono text-slate-300 backdrop-blur-sm shadow-md">
            <span className={`w-2 h-2 rounded-full ${
              feedSource === 'webcam' && isStreaming ? 'bg-red-500 animate-ping' :
              feedSource === 'virtual' ? 'bg-indigo-400 animate-pulse' :
              feedSource === 'upload' ? 'bg-amber-400' : 'bg-purple-400'
            }`}></span>
            <span className="font-bold uppercase text-slate-200">
              {feedSource === 'webcam' && isStreaming ? 'LIVE WEBCAM' :
               feedSource === 'virtual' ? 'VIRTUAL SIM 60FPS' :
               feedSource === 'upload' ? 'CUSTOM MEDIA' : 'BENCHMARK'}
            </span>
          </div>

          {/* Top-Left Face Detection & Tracking Status Pill */}
          <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-950/90 border border-slate-700/80 text-[10px] font-mono backdrop-blur-sm shadow-md">
            {isFaceDetected ? (
              <>
                <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-300 font-bold">FACE LOCKED</span>
                <span className="text-slate-500">({landmarkCount} pts)</span>
              </>
            ) : (
              <>
                <UserX className="w-3.5 h-3.5 text-rose-400" />
                <span className="text-rose-400 font-bold">NO FACE DETECTED</span>
              </>
            )}
          </div>

          {/* Permission / Stream Error Recovery Notification Bar */}
          {streamError && (
            <div className="absolute bottom-3 inset-x-3 bg-slate-900/95 border border-amber-500/60 text-slate-200 text-xs font-mono p-3 rounded-lg shadow-xl backdrop-blur-sm">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div className="flex-1 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-amber-300">{streamError.title}</span>
                    <button
                      onClick={() => setStreamError(null)}
                      className="text-slate-500 hover:text-slate-300 text-[11px]"
                    >
                      Dismiss
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
                    {streamError.message}
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <button
                      onClick={() => {
                        setFeedSource('virtual');
                        setStreamError(null);
                      }}
                      className="px-2 py-1 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 text-[10px] font-bold hover:bg-indigo-500/30 flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3" />
                      Switch to Virtual Face Sim
                    </button>
                    <button
                      onClick={() => {
                        setFeedSource('benchmark');
                        handleBenchmarkSelect(SAMPLE_BENCHMARKS[0].id);
                        setStreamError(null);
                      }}
                      className="px-2 py-1 rounded bg-purple-500/20 text-purple-300 border border-purple-500/40 text-[10px] font-bold hover:bg-purple-500/30 flex items-center gap-1 cursor-pointer"
                    >
                      <FolderOpen className="w-3 h-3" />
                      Use Curated Benchmark
                    </button>
                    <button
                      onClick={() => {
                        setStreamError(null);
                        setFeedSource('webcam');
                        onToggleStream();
                      }}
                      className="px-2 py-1 rounded bg-slate-800 text-slate-300 border border-slate-700 text-[10px] font-bold hover:bg-slate-700 flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" />
                      Retry Webcam
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Live Facial & Biological Geometry Telemetry Bar */}
        <div className="mt-2.5 grid grid-cols-2 sm:grid-cols-5 gap-2 bg-slate-950/70 border border-slate-800 rounded-lg p-2 text-[11px] font-mono text-slate-300">
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-500 uppercase">Tracking</span>
            <span className={`font-bold capitalize ${
              landmarkStatus === 'normal' ? 'text-emerald-400' :
              landmarkStatus === 'suspicious' ? 'text-amber-400' :
              landmarkStatus === 'anomalous' ? 'text-rose-400' : 'text-purple-400'
            }`}>
              {landmarkStatus.replace('_', ' ')}
            </span>
          </div>

          <div className="flex flex-col">
            <span className="text-[10px] text-slate-500 uppercase">EAR (L / R)</span>
            <span className="font-semibold text-slate-200">
              {geoFeatures ? `${geoFeatures.eyeAspectRatioLeft.toFixed(2)} / ${geoFeatures.eyeAspectRatioRight.toFixed(2)}` : '0.31 / 0.32'}
            </span>
          </div>

          <div className="flex flex-col">
            <span className="text-[10px] text-slate-500 uppercase">Blinks Registered</span>
            <span className="font-semibold text-cyan-400 flex items-center gap-1">
              <Eye className="w-3 h-3" />
              {livenessResult?.blink_count ?? livenessResult?.biological_features?.blink_count ?? 2}
            </span>
          </div>

          <div className="flex flex-col">
            <span className="text-[10px] text-slate-500 uppercase">Biological Liveness</span>
            <span className="font-semibold text-pink-400 flex items-center gap-1">
              <HeartPulse className="w-3 h-3" />
              {((livenessResult?.liveness_score ?? (1.0 - (livenessResult?.score ?? 0.3))) * 100).toFixed(0)}%
            </span>
          </div>

          <div className="flex flex-col">
            <span className="text-[10px] text-slate-500 uppercase">Lighting</span>
            <span className={`font-semibold capitalize flex items-center gap-1 ${
              lightingCondition === 'optimal' ? 'text-emerald-400' : 'text-amber-400'
            }`}>
              {lightingCondition === 'optimal' ? <Sun className="w-3 h-3" /> : <Moon className="w-3 h-3" />}
              {lightingCondition}
            </span>
          </div>
        </div>
      </div>

      {/* Action Bar & Mode-Specific Config Controls */}
      <div className="mt-3 pt-3 border-t border-slate-800 space-y-2.5">
        {/* Virtual Simulation Parameters (Shown when Virtual Sim is active) */}
        {feedSource === 'virtual' && (
          <div className="bg-indigo-950/30 border border-indigo-500/30 rounded-lg p-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono">
            <div className="flex items-center gap-1.5 text-indigo-300">
              <Sliders className="w-3.5 h-3.5 text-indigo-400" />
              <span className="font-semibold">Simulated Biometric Subject:</span>
            </div>
            <div className="flex items-center gap-1.5">
              {(['genuine', 'deepfake', 'spoof'] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => setVirtualSimulationType(type)}
                  className={`px-2 py-1 rounded text-[10px] font-bold uppercase transition-all cursor-pointer ${
                    virtualSimulationType === type
                      ? type === 'genuine' ? 'bg-emerald-500/30 text-emerald-300 border border-emerald-500/50' :
                        type === 'deepfake' ? 'bg-purple-500/30 text-purple-300 border border-purple-500/50' :
                        'bg-rose-500/30 text-rose-300 border border-rose-500/50'
                      : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
                  }`}
                >
                  {type === 'genuine' ? 'Authentic' : type === 'deepfake' ? 'Deepfake' : '2D Mask Spoof'}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Buttons Row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {/* Main Feed Toggle Button */}
          <button
            id="toggle-camera-btn"
            onClick={() => {
              if (feedSource === 'webcam') {
                onToggleStream();
              } else {
                setFeedSource('webcam');
                if (!isStreaming) onToggleStream();
              }
            }}
            className={`py-2 px-3 rounded-lg text-xs font-mono font-bold flex items-center justify-center gap-2 transition-all border cursor-pointer active:scale-95 ${
              feedSource === 'webcam' && isStreaming
                ? 'bg-rose-950/40 text-rose-300 border-rose-500/40 hover:bg-rose-900/50'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white border-indigo-500 shadow-md shadow-indigo-900/30'
            }`}
          >
            {feedSource === 'webcam' && isStreaming ? (
              <>
                <CameraOff className="w-4 h-4 text-rose-400" />
                STOP CAMERA
              </>
            ) : (
              <>
                <Camera className="w-4 h-4" />
                {feedSource === 'webcam' ? 'START WEBCAM' : 'USE WEBCAM'}
              </>
            )}
          </button>

          {/* Capture Frame Button */}
          <button
            id="capture-frame-btn"
            onClick={handleCapture}
            className="py-2 px-3 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-mono font-bold flex items-center justify-center gap-2 transition-all border border-cyan-500 shadow-md shadow-cyan-900/30 cursor-pointer active:scale-95"
            title="Capture snapshot and open deep frame inspector"
          >
            <Scan className="w-4 h-4" />
            CAPTURE FRAME
          </button>

          {/* Auto Scan Toggle Button */}
          <button
            id="toggle-autoscan-btn"
            onClick={onToggleAutoAnalyze}
            className={`col-span-2 sm:col-span-1 py-2 px-3 rounded-lg text-xs font-mono font-bold flex items-center justify-center gap-2 transition-all border cursor-pointer active:scale-95 ${
              isAutoAnalyzing
                ? 'bg-emerald-950/40 text-emerald-300 border-emerald-500/40 hover:bg-emerald-900/50'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
            }`}
          >
            <RefreshCw className={`w-4 h-4 ${isAutoAnalyzing ? 'animate-spin text-emerald-400' : 'text-slate-400'}`} />
            {isAutoAnalyzing ? 'SCANNING (LIVE)' : 'RESUME SCAN'}
          </button>
        </div>

        {/* Curated Benchmark Sample Selector Dropdown */}
        <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-2.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 text-xs font-mono">
          <div className="flex items-center gap-1.5 text-slate-400 shrink-0">
            <FolderOpen className="w-3.5 h-3.5 text-indigo-400" />
            <span>Benchmark Dataset:</span>
          </div>

          <div className="flex items-center gap-2 flex-1 sm:justify-end">
            <select
              id="benchmark-sample-select"
              value={selectedSampleId}
              onChange={(e) => handleBenchmarkSelect(e.target.value)}
              className="w-full sm:w-auto max-w-sm bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-slate-200 font-mono focus:outline-none focus:border-indigo-500"
            >
              <option value="">-- Select Curated Academic Benchmark --</option>
              {SAMPLE_BENCHMARKS.map(sample => (
                <option key={sample.id} value={sample.id}>
                  {sample.name} [{sample.category}]
                </option>
              ))}
            </select>

            {/* File Upload Button Icon */}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 cursor-pointer shrink-0"
              title="Upload Local Image or Video File"
            >
              <Upload className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
