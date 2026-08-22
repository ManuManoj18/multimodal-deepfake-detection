export interface LiteraturePaper {
  id: number;
  citationNumber: number;
  title: string;
  year: number;
  authors: string;
  venue: string;
  accuracy: string;
  summary: string;
  methodology: string;
  keyStrengths: string[];
  limitations: string[];
  fullCitation: string;
}

export interface HardwareSpec {
  tier: 'Minimum Configuration' | 'Recommended Configuration';
  processor: string;
  ram: string;
  storage: string;
  gpu: string;
  camera: string;
}

export interface SoftwareSpec {
  category: string;
  technology: string;
  role: string;
}

export const ACADEMIC_PROJECT_INFO = {
  title: "Real-Time Multimodal Fusion Network for spoofing detection using hybrid AI algorithms",
  sdgGoal: "SDG No. 9: Industry, Innovation and Infrastructure",
  sdgDescription: "Fosters resilient digital authentication infrastructure, secure identity verification systems, and innovative hybrid AI algorithms to protect banking, public services, and digital identity platforms against generative cyber-threats and presentation fraud.",

  abstract: `Face recognition is now widely used for banking, surveillance, and identity verification, but this has made it a target for both simple spoofing attacks like printed photos and replayed videos, and convincing AI-generated deepfakes used for fraud and impersonation. Existing detection systems generally address only one of these threats at a time, depend on a single detection signal that can be bypassed, and are rarely tested for real-time performance or against manipulation techniques outside their training data. This project proposes a real-time multimodal system that combines liveness detection with deepfake analysis by examining texture, frequency artifacts, and biological cues such as blinking and lip synchronization together, using a fusion approach that treats disagreement between detection signals as useful information rather than averaging it away, while also providing visual explanations for its decisions and being evaluated across multiple datasets to confirm it generalizes beyond the data it was trained on.`,

  introduction: `Face recognition has become one of the most widely used methods for confirming someone's identity, unlocking smartphones, verifying bank accounts, running surveillance systems, and securing borders. But as more of our lives depend on cameras recognizing our faces, attackers have found ways around it, using printed photos, recorded videos, masks, or AI-generated deepfakes that closely mimic a person's expressions and movements for fraud, identity theft, and spreading false information, and these fakes are getting harder to catch by eye. Most existing detection systems check only one sign at a time, such as unnatural blinking or slightly off textures, which means they tend to work only on the data they were trained on and struggle against unfamiliar fakes, run offline on pre-recorded footage rather than live, and rarely explain why something was flagged, leaving users to just trust the output. This project addresses these gaps by building a real-time system that examines texture patterns, frequency-domain artifacts, and biological cues like blinking and lip movement together, and instead of averaging these signals, pays attention to when they disagree, treating that conflict as useful information rather than noise, so it stays accurate against fakes it hasn't seen before, works live through a webcam, and shows users a visual explanation for its decision, making it more reliable for banking, surveillance, and everyday identity verification.`,

  literatureSurvey: [
    {
      id: 1,
      citationNumber: 1,
      title: "Enhancing Deepfake Detection with an Ensemble of Specialized Neural Networks",
      year: 2026,
      authors: "B. Rajesh, P. L. Sruthi, R. Tamilkodi, B. Anusha, K. Suryakala, and K. M. D. S. Pradeep",
      venue: "Proc. 2026 IEEE Int. Conf. Converg. Comput. Technol. (I3CTCON), pp. 1–5",
      accuracy: "94% Accuracy",
      summary: "This system proposes an ensemble-based deepfake detection framework that combines three specialized models: EfficientNet-B7, LipForensics, and Face X-ray to detect fake videos more accurately. EfficientNet-B7 analyzes overall visual features, Face X-ray detects facial blending artifacts, and LipForensics identifies unnatural lip movements. The outputs from all three models are combined to make the final prediction. The system also provides a simple Streamlit-based interface where users can upload videos and view the detection results. Experimental results show that the ensemble approach achieves 94% accuracy, outperforming individual detection models.",
      methodology: "Tri-model ensemble (EfficientNet-B7 + LipForensics + Face X-ray) with weighted scoring and Streamlit interface.",
      keyStrengths: ["Multi-model complementary coverage", "Streamlit UI for video uploads", "94% classification accuracy"],
      limitations: ["No conflict resolution when component models disagree; relies on simple aggregate scoring", "Tested offline on uploaded media rather than live webcam stream", "Excludes presentation spoof attacks (print/replay)"],
      fullCitation: `[1] B. Rajesh, P. L. Sruthi, R. Tamilkodi, B. Anusha, K. Suryakala, and K. M. D. S. Pradeep, "Enhancing deepfake detection with an ensemble of specialized neural networks," in Proc. 2026 IEEE Int. Conf. Converg. Comput. Technol. (I3CTCON) pp. 1–5, 2026`
    },
    {
      id: 2,
      citationNumber: 2,
      title: "Hybrid CNN-Transformer Based Deepfake Detection with Blockchain and Secure Multi Party Computation",
      year: 2026,
      authors: "Ananth G, M. T, R. P. M, K. Indira, and R. Lavanya",
      venue: "Proc. 2026 Int. Conf. Intell. Comput. Netw. Secur. (ICICNS)",
      accuracy: "96% Accuracy",
      summary: "This system proposes a Hybrid CNN-Transformer deepfake detection framework that combines CNN and Transformer models to improve deepfake detection accuracy. CNN extracts local facial features, while the Transformer captures global relationships and structural inconsistencies in images. The system also integrates Blockchain to securely store detection results and Secure Multi-Party Computation (SMPC) to protect user privacy during verification. The combined approach provides secure, tamper-proof, and privacy-preserving deepfake detection with 96% accuracy, making it suitable for digital forensics and media authentication.",
      methodology: "CNN (local features) + Vision Transformer (global structural inconsistencies) with Blockchain audit logging and SMPC privacy.",
      keyStrengths: ["Captures local and global structural relations", "Blockchain immutable audit trail", "96% benchmark accuracy"],
      limitations: ["Performance is heavily tied to large training dataset availability", "High computational complexity of SMPC and Vision Transformer limits real-time 60fps edge execution", "No explicit liveness/spoofing detection"],
      fullCitation: `[2] A. G, M. T, R. P. M, K. Indira, and R. Lavanya, "Hybrid CNN-Transformer based deepfake detection with blockchain and secure multi party computation," in Proc. 2026 Int. Conf. Intell. Comput. Netw. Secur. (ICICNS), 2026`
    },
    {
      id: 3,
      citationNumber: 3,
      title: "Deepfake Detection Using AI and Machine Learning Algorithms",
      year: 2025,
      authors: "Garima Chandel, A. Kumar, K. Malik, K. Gurani, K. Gahlawat, and S. K. Saini",
      venue: "Proc. 2025 IEEE Int. Conf. Comput. Electron. Electr. Eng. Their Appl. (IC2E3)",
      accuracy: "93% – 94% Accuracy",
      summary: "This system proposes an AI and Machine Learning-based deepfake detection framework for identifying fake images and videos. The process begins by preprocessing the input using face detection and frame extraction, followed by feature extraction using deep learning models such as CNN, XceptionNet, EfficientNet, and LSTM. The extracted features are then used to classify the uploaded media as real or fake. The system supports image- and video-based detection through a simple upload interface and achieves 93–94% detection accuracy. It also discusses different datasets, detection techniques, and challenges in building robust deepfake detection systems.",
      methodology: "Face preprocessing pipeline with multi-backbone feature extraction (CNN, XceptionNet, EfficientNet, LSTM) for classification.",
      keyStrengths: ["Multi-model comparative evaluation", "Handles both static images and temporal video clips", "Solid 93-94% accuracy"],
      limitations: ["Offline batch classifier on pre-recorded clips", "No visual explainability or heatmaps for the end user", "Cannot detect physical presentation spoofs"],
      fullCitation: `[3] G. Chandel, A. Kumar, K. Malik, K. Gurani, K. Gahlawat, and S. K. Saini, "Deepfake detection using AI and machine learning algorithms," in Proc. 2025 IEEE Int. Conf. Comput. Electron. Electr. Eng. Their Appl. (IC2E3), 2025`
    },
    {
      id: 4,
      citationNumber: 4,
      title: "Exploring Autonomous Methods for Deepfake Detection: A Detailed Survey on Techniques and Evaluation",
      year: 2025,
      authors: "Reshma Sunil, P. Mer, A. Diwan, R. Mahadeva, and A. Sharma",
      venue: "Heliyon, vol. 11, 2025",
      accuracy: "Literature Synthesis",
      summary: "This paper presents a survey of deepfake detection techniques for images, videos, audio, and real-time media. It reviews AI methods such as CNN, RNN/LSTM, GAN fingerprint detection, facial landmark analysis, and audiovisual synchronization. The paper also compares popular datasets, evaluation metrics, and existing detection approaches. It discusses the strengths, limitations, and future directions for developing more accurate and reliable deepfake detection systems.",
      methodology: "Comprehensive taxonomy of autonomous visual, acoustic, and multimodal detection architectures and cross-dataset evaluations.",
      keyStrengths: ["Broad coverage of GAN fingerprinting & facial landmarks", "Dataset comparison and metric benchmarking", "Highlights real-time and multimodal gaps"],
      limitations: ["Identifies that most existing systems lack real-time live webcam deployment and fail when multiple detection signals conflict", "Survey only (no novel fusion algorithm implementation)"],
      fullCitation: `[4] R. Sunil, P. Mer, A. Diwan, R. Mahadeva, and A. Sharma, "Exploring autonomous methods for deepfake detection: A detailed survey on techniques and evaluation," Heliyon, vol. 11, 2025`
    },
    {
      id: 5,
      citationNumber: 5,
      title: "A Hybrid Deep Learning Framework for Multimodal DeepFake Detection",
      year: 2025,
      authors: "Srushti Chikkanna, C. Mrutyunjaya, R. Manjappa, C. M. Lakshmanagowda, R. T. Venkatesh, and S. G. Murthy",
      venue: "Int. J. Saf. Secur. Eng., vol. 15, pp. 1995–2004",
      accuracy: "97.9% Accuracy",
      summary: "This system proposes a hybrid deep learning framework for detecting DeepFakes in both images and videos. It uses MTCNN to detect and crop faces, EfficientNet-B0 to extract spatial features, and LSTM to analyze temporal changes across video frames. The extracted features are combined to classify the input as Real or Fake. The system also provides a web-based interface for real-time image and video analysis. Experimental results show that the proposed framework achieves 97.9% accuracy, outperforming existing methods while maintaining low computational complexity.",
      methodology: "MTCNN Face Cropping + EfficientNet-B0 Spatial Features + LSTM Temporal Recurrent Layers.",
      keyStrengths: ["High 97.9% benchmark accuracy", "Low computational complexity", "Web-based analysis UI"],
      limitations: ["Shows comparatively lower confidence scores when tested against smaller, non-standard datasets", "Lacks disagreement-aware conflict handling", "Does not analyze frequency spectra"],
      fullCitation: `[5] S. Chikkanna, C. Mrutyunjaya, R. Manjappa, C. M. Lakshmanagowda, R. T. Venkatesh, and S. G. Murthy, "A hybrid deep learning framework for multimodal DeepFake detection," Int. J. Saf. Secur. Eng., vol. 15, pp. 1995–2004, Oct. 2025`
    },
    {
      id: 6,
      citationNumber: 6,
      title: "A New Wave of Texture Feature: Enhancing Deepfake Detection via Image Waveform",
      year: 2024,
      authors: "Ga San Jhun, P. M. Hong, K. Lee, J. H. Ahn, Y. S. Kim, D. Kang, and Y. K. Lee",
      venue: "IEEE International Conference Proceedings, pp. 234–238",
      accuracy: "Enhanced Dual-Branch SOTA",
      summary: "This system proposes a new way to turn a face photo into a pattern they call an 'Image Waveform,' which makes hidden smoothing and blending traces left behind by deepfake-making software much easier to spot with the eye and for a computer to analyze. They do this by looking at each column of pixels in the image, checking which red, green, and blue color values show up, removing repeats, and turning that into a waveform-like picture the same size as the original. Then they feed both the original face photo and its waveform version into two separate branches of a neural network, and combine what each branch learns to make a final decision on whether the image is real or fake. In their tests, this combined approach worked better than just using the plain photo alone, and also beat other existing detection methods, showing that turning an image into this waveform pattern helps computers catch deepfakes more accurately.",
      methodology: "Dual-branch neural network processing original RGB face image alongside color waveform projection matrix.",
      keyStrengths: ["Highlights subtle smoothing and GAN blending boundaries", "Dual-branch representation learning", "Outperforms pure spatial CNNs"],
      limitations: ["High-accuracy dual-branch architecture demands significant computational resources, conflicting with practical real-time edge deployment", "Real-time webcam operation listed as future work rather than demonstrated capability"],
      fullCitation: `[6] G. S. Jhun, P. M. Hong, K. Lee, J. H. Ahn, Y. S. Kim, D. Kang, and Y. K. Lee, "A New Wave of Texture Feature: Enhancing Deepfake Detection via Image Waveform," pp. 234–238, 2024`
    },
    {
      id: 7,
      citationNumber: 7,
      title: "Improving Deepfake Detection by Mixing Top Solutions of the DFDC",
      year: 2022,
      authors: "Anis Trabelsi, M. M. Pic, and J.-L. Dugelay",
      venue: "Proc. 30th Eur. Signal Process. Conf. (EUSIPCO), pp. 643–647",
      accuracy: "+2.26% Accuracy Boost over Single SOTA",
      summary: "This system proposes an ensemble-based deepfake detection framework by combining the top-performing models from the DeepFake Detection Challenge (DFDC). It analyzes the predictions of multiple deep learning models and merges them using ensemble techniques such as majority voting, bagging, boosting, and stacking. The combined model improves detection performance by reducing errors made by individual models. Experimental results show that the ensemble approach improves accuracy by up to 2.26% and significantly reduces log loss, making deepfake detection more reliable than using a single model.",
      methodology: "Ensemble fusion using voting, bagging, boosting, and stacking across DeepFake Detection Challenge (DFDC) models.",
      keyStrengths: ["Systematic ensemble comparison", "Improves generalization and reduces log loss", "Proven on DFDC benchmark"],
      limitations: ["Does not describe any mechanism for resolving cases where component models disagree, relying only on aggregate scoring", "No explainability or biological liveness checking"],
      fullCitation: `[7] A. Trabelsi, M. M. Pic, and J.-L. Dugelay, "Improving deepfake detection by mixing top solutions of the DFDC," in Proc. 30th Eur. Signal Process. Conf. (EUSIPCO), pp. 643–647, 2022`
    },
    {
      id: 8,
      citationNumber: 8,
      title: "Comparative Analysis on Different DeepFake Detection Methods and Semi Supervised GAN Architecture for DeepFake Detection",
      year: 2022,
      authors: "Jerry John and B. V. Sherif",
      venue: "Proc. 6th Int. Conf. IoT Social, Mobile, Anal. Cloud (I-SMAC), pp. 516–521",
      accuracy: "92.3% Accuracy (at 40,000 samples)",
      summary: "This system proposes building and testing their own detector using a 'semi-supervised GAN,' a setup where a generator creates fake practice images while a discriminator learns to tell real from fake, but unlike a normal GAN, this discriminator is trained using a mix of labeled data (photos already marked real or fake) and unlabeled data, which means it needs less manually labeled data to learn well. They trained and tested this model using two datasets, one of real face photos and one of deepfake videos, and found that accuracy kept improving as they fed it more training images, topping out at about 92.3% accuracy when using around 40,000 images, compared to lower accuracy scores when using smaller amounts of data. The main takeaway is that combining supervised and unsupervised learning in one GAN-based model can detect deepfakes fairly well, and like most deep learning systems, giving it more training data leads to better results.",
      methodology: "Semi-supervised GAN with mixed labeled and unlabeled discriminator training.",
      keyStrengths: ["Reduces dependency on massive labeled datasets", "Scalable semi-supervised training curve", "92.3% peak accuracy"],
      limitations: ["Performance is closely tied to dataset size and prone to severe degradation with small datasets", "No multimodal fusion or disagreement mitigation mechanism"],
      fullCitation: `[8] J. John and B. V. Sherif, "Comparative Analysis on Different DeepFake Detection Methods and Semi Supervised GAN Architecture for DeepFake Detection," in Proceeding of 6th Int. Conf. IoT Social, Mobile, Anal. Cloud (I-SMAC) pp. 516–521, 2022`
    }
  ] as LiteraturePaper[],

  drawbacksOfExistingSystems: [
    "Most systems are validated on only one or two datasets, so their accuracy does not confirm how well they generalize to deepfake generation methods they were not trained on.",
    "The majority focus solely on deepfake classification and leave presentation attacks such as printed photos or replayed video screens completely unaddressed.",
    "Several systems report strong accuracy figures without any explanation of how a decision was reached, offering no interpretability for the end user.",
    "Performance in some systems is closely tied to the size of the training dataset ([2], [8]), raising doubts about consistency when labelled data is limited.",
    "High-accuracy hybrid architectures ([6]) demand significant computational resources, which conflicts with the goal of practical, real-time deployment.",
    "Real-time operation is frequently listed as future work rather than a demonstrated capability ([6]), and none of the reviewed systems combine live webcam-based authentication with deepfake detection in a single working pipeline.",
    "Feature-based and classical ML combinations ([5]) show comparatively lower accuracy and confidence scores when tested against smaller, non-standard datasets.",
    "Ensemble-based approaches ([7], [8]) improve detection by combining multiple models but do not describe any mechanism for resolving cases where the component models disagree, relying only on aggregate scoring."
  ],

  proposedSystem: {
    description: `The proposed system is a real-time, multimodal deepfake and spoofing detection framework that uses a disagreement-aware fusion mechanism to improve detection accuracy instead of relying on a single detection method or simple score averaging. The system processes live webcam input by running four detection modules in parallel. The first module performs texture analysis using Vision Transformer (ViT) or EfficientNet-based architectures to identify abnormal facial texture patterns commonly found in GAN-generated faces. The second module analyzes the frequency domain using Fast Fourier Transform (FFT) and Discrete Cosine Transform (DCT) techniques to detect spectral artifacts introduced by generative models. The third module detects biological cues such as eye blink rate, lip synchronization, and subtle facial micro-movements to verify the presence of a live human. The fourth module evaluates facial landmark coherence by analyzing facial geometry and identifying structural inconsistencies that are often present in synthetic or manipulated faces. The outputs of all four modules are intelligently fused using the disagreement-aware mechanism, enabling the system to make accurate and robust real-time decisions while reducing false positives and improving resistance to sophisticated deepfake and spoofing attacks.`,
    modules: [
      {
        name: "1. Texture Analysis Module",
        technology: "Vision Transformer (ViT) / EfficientNet & LBP Micro-Pattern Extraction",
        task: "Extracts texture feature vectors to identify abnormal facial skin texture, unnatural smoothing, specular reflections, and blending boundaries commonly left by GAN and diffusion generators."
      },
      {
        name: "2. Frequency-Domain Analysis Module",
        technology: "2D Fast Fourier Transform (FFT) & Discrete Cosine Transform (DCT)",
        task: "Analyzes radial power spectra, azimuthal decay, and high-to-low energy ratios to detect subtle upsampling checkerboard artifacts introduced by transposed convolutions."
      },
      {
        name: "3. Biological Cues Detection Module",
        technology: "MediaPipe Face Mesh Temporal Micro-Movement & Eye/Lip Tracker",
        task: "Continuously tracks dynamic biological signatures: Eye Aspect Ratio (EAR) blink rate, Mouth Aspect Ratio (MAR) speech synchronization, and 3D non-rigid strain to verify genuine living presence."
      },
      {
        name: "4. Facial Landmark Coherence Module",
        technology: "468-Point Anthropometric Topology & Mesh Coherence Analyzer",
        task: "Evaluates bilateral structural symmetry, interpupillary distance stability, and boundary gradient consistency to catch geometric warping and temporal jitter typical of face-swap deepfakes."
      },
      {
        name: "5. Disagreement-Aware Fusion Engine",
        technology: "Conflict Resolution Core, Weighted Evaluation & Scikit-Learn Classifier",
        task: "Evaluates statistical variance across all 4 modules. Instead of collapsing or averaging conflicting signals, treats disagreement as a distinct uncertain state, calibrating confidence dynamically."
      }
    ]
  },

  objectives: [
    "To build a detection pipeline that responds to both classic presentation attacks and AI-generated deepfakes within a single authentication flow, rather than treating them as separate problems.",
    "To design a fusion mechanism that captures the value of disagreement between detection modules, instead of collapsing multiple signals into one averaged score.",
    "To operate the entire detection process in real time on live webcam input, so the system can support practical use cases like banking logins or video-call verification rather than only offline video analysis.",
    "To keep the model's decisions interpretable through visual attention maps, so users and reviewers can see which facial region or detection signal contributed to a real/fake classification."
  ],

  advantages: [
    "Combines liveness detection with deepfake detection, covering both simple presentation attacks and AI-generated fakes within one pipeline, which none of the reviewed systems do together.",
    "Uses a disagreement-aware fusion mechanism that treats conflicting outputs between detection modules as a meaningful signal rather than only averaging or voting on scores.",
    "Operates as a live, real-time webcam-based authentication system rather than an offline classifier tested on pre-extracted frames.",
    "Provides attention-map based interpretability, showing which facial regions influenced a decision instead of returning a single opaque score."
  ],

  hardwareRequirements: [
    {
      tier: "Minimum Configuration",
      processor: "Intel Core i5 / AMD Ryzen 5",
      ram: "8 GB DDR4",
      storage: "256 GB SSD",
      gpu: "Integrated Graphics or Entry-Level NVIDIA Card",
      camera: "720p HD Standard USB/Integrated Webcam"
    },
    {
      tier: "Recommended Configuration",
      processor: "Intel Core i7 / AMD Ryzen 7 (8+ Cores)",
      ram: "16 GB+ High-Speed DDR4/DDR5",
      storage: "512 GB NVMe SSD",
      gpu: "NVIDIA Tensor Core GPU (T4, RTX 3060/4070 or higher)",
      camera: "Full HD (1080p @ 60fps) Low-Latency Webcam"
    }
  ] as HardwareSpec[],

  softwareRequirements: [
    {
      category: "Frontend UI",
      technology: "React 18 / Tailwind CSS / Streamlit Interface",
      role: "Interactive 60FPS biometric cockpit, real-time HUD mesh, radar charts, and attention map visualizer."
    },
    {
      category: "Backend Engine",
      technology: "Python (Flask / FastAPI) & Node.js Express Hybrid",
      role: "High-throughput asynchronous media pipeline, feature extraction orchestration, and REST API."
    },
    {
      category: "Database & Logging",
      technology: "SQLite (Local Embedded Relational Store)",
      role: "DataStore for prediction logs, audit trails, and biometric evaluation records with zero cloud dependency."
    },
    {
      category: "Computer Vision",
      technology: "OpenCV (Open Source Computer Vision Library)",
      role: "Real-time face detection, alignment, normalization (scaling/cropping), 2D-FFT and Laplacian filtering."
    },
    {
      category: "Deep Learning",
      technology: "TensorFlow / Keras (EfficientNet-B0/B4/ViT)",
      role: "Spatial feature extraction, abnormal texture classification, and patch-based neural inferences."
    },
    {
      category: "Facial Mesh & Cues",
      technology: "MediaPipe (468 3D Landmark Face Mesh)",
      role: "Sub-millimeter biological cue tracking (eye aspect ratio, lip movements, bilateral mesh symmetry)."
    },
    {
      category: "Fusion & Classification",
      technology: "scikit-learn (Machine Learning in Python)",
      role: "Disagreement-aware conflict resolution, weighted evaluation, variance scoring, and calibrated confidence."
    }
  ] as SoftwareSpec[],

  references: [
    `[1] B. Rajesh, P. L. Sruthi, R. Tamilkodi, B. Anusha, K. Suryakala, and K. M. D. S. Pradeep, "Enhancing deepfake detection with an ensemble of specialized neural networks," in Proc. 2026 IEEE Int. Conf. Converg. Comput. Technol. (I3CTCON) pp. 1–5, 2026.`,
    `[2] A. G, M. T, R. P. M, K. Indira, and R. Lavanya, "Hybrid CNN-Transformer based deepfake detection with blockchain and secure multi party computation," in Proc. 2026 Int. Conf. Intell. Comput. Netw. Secur. (ICICNS), 2026.`,
    `[3] G. Chandel, A. Kumar, K. Malik, K. Gurani, K. Gahlawat, and S. K. Saini, "Deepfake detection using AI and machine learning algorithms," in Proc. 2025 IEEE Int. Conf. Comput. Electron. Electr. Eng. Their Appl. (IC2E3), 2025.`,
    `[4] R. Sunil, P. Mer, A. Diwan, R. Mahadeva, and A. Sharma, "Exploring autonomous methods for deepfake detection: A detailed survey on techniques and evaluation," Heliyon, vol. 11, 2025.`,
    `[5] S. Chikkanna, C. Mrutyunjaya, R. Manjappa, C. M. Lakshmanagowda, R. T. Venkatesh, and S. G. Murthy, "A hybrid deep learning framework for multimodal DeepFake detection," Int. J. Saf. Secur. Eng., vol. 15, pp. 1995–2004, Oct. 2025.`,
    `[6] G. S. Jhun, P. M. Hong, K. Lee, J. H. Ahn, Y. S. Kim, D. Kang, and Y. K. Lee, "A New Wave of Texture Feature: Enhancing Deepfake Detection via Image Waveform," pp. 234–238, 2024.`,
    `[7] A. Trabelsi, M. M. Pic, and J.-L. Dugelay, "Improving deepfake detection by mixing top solutions of the DFDC," in Proc. 30th Eur. Signal Process. Conf. (EUSIPCO), pp. 643–647, 2022.`,
    `[8] J. John and B. V. Sherif, "Comparative Analysis on Different DeepFake Detection Methods and Semi Supervised GAN Architecture for DeepFake Detection," in Proceeding of 6th Int. Conf. IoT Social, Mobile, Anal. Cloud (I-SMAC) pp. 516–521, 2022.`
  ]
};
