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
    <div className="bg-[#181b21] border border-[#2d333b] rounded-lg p-4 flex flex-col justify-between">
      {/* Header & Source Mode Selector Tabs */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 mb-3 border-b border-[#242932]">
          <div className="flex items-center gap-2">
            <Video className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-semibold text-[#f0f2f5]">
              Video Sensor &amp; Media Input
            </h3>
          </div>

          <div className="flex items-center gap-2">
            {/* Mesh HUD Toggle */}
            <button
              onClick={onToggleMesh}
              className={`px-2.5 py-1 rounded text-xs font-medium border transition-colors flex items-center gap-1.5 cursor-pointer ${
                showMeshOverlay
                  ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                  : 'bg-[#21262d] text-[#8b949e] border-[#30363d] hover:text-[#d0d7de]'
              }`}
              title="Toggle 68-Point Facial Landmark Mesh Overlay"
            >
              <Eye className="w-3 h-3" />
              <span>Mesh: {showMeshOverlay ? 'ON' : 'OFF'}</span>
            </button>

            {/* Continuous Real-Time Stream Analysis Toggle */}
            <button
              onClick={onToggleAutoAnalyze}
              className={`px-2.5 py-1 rounded text-xs font-medium border transition-colors flex items-center gap-1.5 cursor-pointer ${
                isAutoAnalyzing
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                  : 'bg-[#21262d] text-[#8b949e] border-[#30363d] hover:text-[#d0d7de]'
              }`}
              title="Toggle Continuous Live Video Analysis Loop"
            >
              {isAutoAnalyzing ? <Pause className="w-3 h-3 text-emerald-400" /> : <Play className="w-3 h-3" />}
              <span>Scan: {isAutoAnalyzing ? 'Active' : 'Paused'}</span>
            </button>
          </div>
        </div>

        {/* Input Feed Source Selector Tabs */}
        <div className="grid grid-cols-4 gap-1.5 mb-3 bg-[#111317] p-1 rounded-md border border-[#242932] text-xs">
          {/* 1. Live Webcam */}
          <button
            onClick={() => {
              setFeedSource('webcam');
              if (!isStreaming) onToggleStream();
            }}
            className={`py-1.5 px-2 rounded flex items-center justify-center gap-1.5 transition-colors cursor-pointer font-medium ${
              feedSource === 'webcam' && isStreaming
                ? 'bg-[#21262d] text-amber-400 border border-[#30363d] shadow-sm'
                : 'text-[#8b949e] hover:text-[#d0d7de] hover:bg-[#181b21]'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Live</span> Camera
          </button>

          {/* 2. Virtual Face Simulation */}
          <button
            onClick={() => setFeedSource('virtual')}
            className={`py-1.5 px-2 rounded flex items-center justify-center gap-1.5 transition-colors cursor-pointer font-medium ${
              feedSource === 'virtual'
                ? 'bg-[#21262d] text-amber-400 border border-[#30363d] shadow-sm'
                : 'text-[#8b949e] hover:text-[#d0d7de] hover:bg-[#181b21]'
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
            className={`py-1.5 px-2 rounded flex items-center justify-center gap-1.5 transition-colors cursor-pointer font-medium ${
              feedSource === 'benchmark'
                ? 'bg-[#21262d] text-amber-400 border border-[#30363d] shadow-sm'
                : 'text-[#8b949e] hover:text-[#d0d7de] hover:bg-[#181b21]'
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
            className={`py-1.5 px-2 rounded flex items-center justify-center gap-1.5 transition-colors cursor-pointer font-medium ${
              feedSource === 'upload'
                ? 'bg-[#21262d] text-amber-400 border border-[#30363d] shadow-sm'
                : 'text-[#8b949e] hover:text-[#d0d7de] hover:bg-[#181b21]'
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
          className={`relative w-full aspect-video bg-black rounded-lg overflow-hidden border flex items-center justify-center transition-colors ${
            isDragOver ? 'border-amber-400 bg-amber-950/20' : 'border-[#2d333b]'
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
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#111317]">
                  <div className="p-3 rounded-full bg-[#181b21] border border-[#2d333b] mb-3 text-[#8b949e]">
                    <CameraOff className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-semibold text-[#f0f2f5] mb-1">
                    Camera Standby
                  </h4>
                  <p className="text-xs text-[#8b949e] max-w-sm mb-3">
                    Connect local camera or switch to the virtual facial simulator.
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    <button
                      onClick={onToggleStream}
                      className="px-3.5 py-1.5 rounded-md bg-amber-500 hover:bg-amber-400 text-[#111317] text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      Connect Camera
                    </button>
                    <button
                      onClick={() => setFeedSource('virtual')}
                      className="px-3.5 py-1.5 rounded-md bg-[#21262d] hover:bg-[#2c333e] text-[#d0d7de] text-xs font-medium transition-colors border border-[#30363d] flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      Virtual Sim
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
                  className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center cursor-pointer hover:bg-[#181b21]/50 transition-colors"
                >
                  <div className="p-3 rounded-full bg-[#181b21] border border-[#2d333b] mb-2.5 text-amber-400">
                    <Upload className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-semibold text-[#f0f2f5] mb-1">
                    Upload Forensic Media
                  </h4>
                  <p className="text-xs text-[#8b949e] max-w-xs">
                    Drag and drop or click to upload facial photos or video clips for analysis.
                  </p>
                </div>
              )}
            </>
          )}

          {/* 4. CURATED BENCHMARK DATASET FEED */}
          {feedSource === 'benchmark' && (
            <div className="w-full h-full flex items-center justify-center bg-black p-2">
              <img
                ref={benchmarkImgRef}
                src={SAMPLE_BENCHMARKS.find(s => s.id === selectedSampleId)?.imageUrl || SAMPLE_BENCHMARKS[0].imageUrl}
                alt="Benchmark Sample"
                className="max-h-full max-w-full object-contain rounded border border-[#2d333b]"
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
          <div className="absolute top-3 right-3 flex items-center gap-1.5 px-2 py-1 rounded bg-[#111317]/90 border border-[#2d333b] text-[11px] text-[#d0d7de] backdrop-blur-sm">
            <span className={`w-1.5 h-1.5 rounded-full ${
              feedSource === 'webcam' && isStreaming ? 'bg-rose-400' :
              feedSource === 'virtual' ? 'bg-amber-400' :
              feedSource === 'upload' ? 'bg-blue-400' : 'bg-purple-400'
            }`}></span>
            <span className="font-medium text-[11px]">
              {feedSource === 'webcam' && isStreaming ? 'Live Stream' :
               feedSource === 'virtual' ? 'Virtual Simulation' :
               feedSource === 'upload' ? 'Custom Media' : 'Benchmark'}
            </span>
          </div>

          {/* Top-Left Face Detection & Tracking Status Pill */}
          <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#111317]/90 border border-[#2d333b] text-xs backdrop-blur-sm">
            {isFaceDetected ? (
              <>
                <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400 font-medium">Tracking Face</span>
                <span className="text-[#8b949e] font-mono text-[11px]">({landmarkCount} pts)</span>
              </>
            ) : (
              <>
                <UserX className="w-3.5 h-3.5 text-rose-400" />
                <span className="text-rose-400 font-medium">No Subject Detected</span>
              </>
            )}
          </div>

          {/* Permission / Stream Error Recovery Notification Bar */}
          {streamError && (
            <div className="absolute bottom-3 inset-x-3 bg-[#181b21] border border-amber-500/40 text-[#f0f2f5] text-xs p-3 rounded-md shadow-lg">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div className="flex-1 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-amber-400">{streamError.title}</span>
                    <button
                      onClick={() => setStreamError(null)}
                      className="text-[#8b949e] hover:text-[#d0d7de] text-xs"
                    >
                      Dismiss
                    </button>
                  </div>
                  <p className="text-xs text-[#8b949e] leading-relaxed">
                    {streamError.message}
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <button
                      onClick={() => {
                        setFeedSource('virtual');
                        setStreamError(null);
                      }}
                      className="px-2 py-1 rounded bg-[#21262d] text-amber-400 border border-[#30363d] text-xs font-medium hover:bg-[#2c333e] flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3" />
                      Switch to Virtual Sim
                    </button>
                    <button
                      onClick={() => {
                        setFeedSource('benchmark');
                        handleBenchmarkSelect(SAMPLE_BENCHMARKS[0].id);
                        setStreamError(null);
                      }}
                      className="px-2 py-1 rounded bg-[#21262d] text-[#d0d7de] border border-[#30363d] text-xs font-medium hover:bg-[#2c333e] flex items-center gap-1 cursor-pointer"
                    >
                      <FolderOpen className="w-3 h-3 text-amber-400" />
                      Use Benchmark
                    </button>
                    <button
                      onClick={() => {
                        setStreamError(null);
                        setFeedSource('webcam');
                        onToggleStream();
                      }}
                      className="px-2 py-1 rounded bg-[#21262d] text-[#d0d7de] border border-[#30363d] text-xs font-medium hover:bg-[#2c333e] flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" />
                      Retry Camera
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Live Facial & Biological Geometry Telemetry Bar */}
        <div className="mt-2.5 grid grid-cols-2 sm:grid-cols-5 gap-2 bg-[#111317] border border-[#242932] rounded-md p-2.5 text-xs text-[#d0d7de]">
          <div className="flex flex-col">
            <span className="text-[10px] text-[#8b949e] font-medium">Tracking State</span>
            <span className={`font-medium capitalize ${
              landmarkStatus === 'normal' ? 'text-emerald-400' :
              landmarkStatus === 'suspicious' ? 'text-amber-400' :
              landmarkStatus === 'anomalous' ? 'text-rose-400' : 'text-amber-400'
            }`}>
              {landmarkStatus.replace('_', ' ')}
            </span>
          </div>

          <div className="flex flex-col">
            <span className="text-[10px] text-[#8b949e] font-medium">EAR (L / R)</span>
            <span className="font-mono text-[#f0f2f5]">
              {geoFeatures ? `${geoFeatures.eyeAspectRatioLeft.toFixed(2)} / ${geoFeatures.eyeAspectRatioRight.toFixed(2)}` : '0.31 / 0.32'}
            </span>
          </div>

          <div className="flex flex-col">
            <span className="text-[10px] text-[#8b949e] font-medium">Blinks Count</span>
            <span className="font-mono text-[#f0f2f5] flex items-center gap-1">
              <Eye className="w-3 h-3 text-amber-400" />
              {livenessResult?.blink_count ?? livenessResult?.biological_features?.blink_count ?? 2}
            </span>
          </div>

          <div className="flex flex-col">
            <span className="text-[10px] text-[#8b949e] font-medium">Liveness Index</span>
            <span className="font-mono text-amber-400 flex items-center gap-1 font-semibold">
              <HeartPulse className="w-3 h-3 text-amber-400" />
              {((livenessResult?.liveness_score ?? (1.0 - (livenessResult?.score ?? 0.3))) * 100).toFixed(0)}%
            </span>
          </div>

          <div className="flex flex-col">
            <span className="text-[10px] text-[#8b949e] font-medium">Illumination</span>
            <span className={`capitalize flex items-center gap-1 font-medium ${
              lightingCondition === 'optimal' ? 'text-emerald-400' : 'text-amber-400'
            }`}>
              {lightingCondition === 'optimal' ? <Sun className="w-3 h-3" /> : <Moon className="w-3 h-3" />}
              {lightingCondition}
            </span>
          </div>
        </div>
      </div>

      {/* Action Bar & Mode-Specific Config Controls */}
      <div className="mt-3 pt-3 border-t border-[#242932] space-y-2.5">
        {/* Virtual Simulation Parameters (Shown when Virtual Sim is active) */}
        {feedSource === 'virtual' && (
          <div className="bg-[#111317] border border-[#242932] rounded-md p-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5 text-[#d0d7de]">
              <Sliders className="w-3.5 h-3.5 text-amber-400" />
              <span className="font-medium">Simulated Biometric Subject:</span>
            </div>
            <div className="flex items-center gap-1.5">
              {(['genuine', 'deepfake', 'spoof'] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => setVirtualSimulationType(type)}
                  className={`px-2 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
                    virtualSimulationType === type
                      ? type === 'genuine' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' :
                        type === 'deepfake' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40' :
                        'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                      : 'bg-[#181b21] text-[#8b949e] border border-[#2d333b] hover:text-[#d0d7de]'
                  }`}
                >
                  {type === 'genuine' ? 'Authentic' : type === 'deepfake' ? 'Deepfake' : '2D Mask Spoof'}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Buttons Row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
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
            className={`py-1.5 px-3 rounded-md text-xs font-medium flex items-center justify-center gap-1.5 transition-colors border cursor-pointer ${
              feedSource === 'webcam' && isStreaming
                ? 'bg-rose-500/10 text-rose-400 border-rose-500/30 hover:bg-rose-500/20'
                : 'bg-[#21262d] hover:bg-[#2c333e] text-[#d0d7de] border-[#30363d]'
            }`}
          >
            {feedSource === 'webcam' && isStreaming ? (
              <>
                <CameraOff className="w-3.5 h-3.5 text-rose-400" />
                Stop Camera
              </>
            ) : (
              <>
                <Camera className="w-3.5 h-3.5 text-amber-400" />
                {feedSource === 'webcam' ? 'Start Camera' : 'Use Camera'}
              </>
            )}
          </button>

          {/* Capture Frame Button */}
          <button
            id="capture-frame-btn"
            onClick={handleCapture}
            className="py-1.5 px-3 rounded-md bg-[#21262d] hover:bg-[#2c333e] text-[#d0d7de] text-xs font-medium flex items-center justify-center gap-1.5 transition-colors border border-[#30363d] cursor-pointer"
            title="Capture snapshot and open deep frame inspector"
          >
            <Scan className="w-3.5 h-3.5 text-amber-400" />
            Capture Snapshot
          </button>

          {/* Auto Scan Toggle Button */}
          <button
            id="toggle-autoscan-btn"
            onClick={onToggleAutoAnalyze}
            className={`col-span-2 sm:col-span-1 py-1.5 px-3 rounded-md text-xs font-medium flex items-center justify-center gap-1.5 transition-colors border cursor-pointer ${
              isAutoAnalyzing
                ? 'bg-amber-500 hover:bg-amber-400 text-[#111317] font-semibold border-amber-500 shadow-sm'
                : 'bg-[#21262d] hover:bg-[#2c333e] text-[#d0d7de] border-[#30363d]'
            }`}
          >
            <RefreshCw className="w-3.5 h-3.5" />
            {isAutoAnalyzing ? 'Scanning Active' : 'Resume Scan'}
          </button>
        </div>

        {/* Curated Benchmark Sample Selector Dropdown */}
        <div className="bg-[#111317] border border-[#242932] rounded-md p-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5 text-[#8b949e] shrink-0">
            <FolderOpen className="w-3.5 h-3.5 text-amber-400" />
            <span>Benchmark Dataset:</span>
          </div>

          <div className="flex items-center gap-2 flex-1 sm:justify-end">
            <select
              id="benchmark-sample-select"
              value={selectedSampleId}
              onChange={(e) => handleBenchmarkSelect(e.target.value)}
              className="w-full sm:w-auto max-w-sm bg-[#181b21] border border-[#2d333b] rounded px-2.5 py-1 text-xs text-[#d0d7de] focus:outline-none focus:border-amber-500"
            >
              <option value="">-- Select Benchmark Sample --</option>
              {SAMPLE_BENCHMARKS.map(sample => (
                <option key={sample.id} value={sample.id}>
                  {sample.name} [{sample.category}]
                </option>
              ))}
            </select>

            {/* File Upload Button Icon */}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-1 rounded bg-[#21262d] hover:bg-[#2c333e] text-[#d0d7de] border border-[#30363d] cursor-pointer shrink-0"
              title="Upload Local Image or Video File"
            >
              <Upload className="w-3.5 h-3.5 text-amber-400" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
