import React, { useState } from 'react';
import { Camera, Wand2, History, ArrowLeft, Download, RotateCcw, Quote, Sparkles } from 'lucide-react';
import CameraCapture from './components/Camera';
import Button from './components/Button';
import { generateTimeTravelImage } from './services/gemini';
import { AppStep, Era, ProcessingState } from './types';

// Predefined Eras
const ERAS: Era[] = [
  { 
    id: '1920s', 
    name: 'Roaring 20s', 
    description: 'Jazz, flappers, and art deco style.', 
    promptModifier: 'as a character in the 1920s Great Gatsby era, wearing vintage 1920s fashion, art deco background, sepia tone, film grain, highly detailed, photorealistic.',
    icon: '🎷'
  },
  { 
    id: 'vikings', 
    name: 'Viking Age', 
    description: 'Fierce warriors and snowy landscapes.', 
    promptModifier: 'as a fierce Viking warrior, wearing fur and leather armor, snowy fjord background, dramatic lighting, epic atmosphere, 8k resolution, cinematic.',
    icon: '⚔️'
  },
  { 
    id: 'wildwest', 
    name: 'Wild West', 
    description: 'Cowboys, saloons, and dust.', 
    promptModifier: 'as a cowboy or cowgirl in the American Wild West, wearing cowboy hat and leather duster, wooden saloon background, dusty atmosphere, western movie style, highly detailed.',
    icon: '🤠'
  },
  { 
    id: 'cyberpunk', 
    name: 'Cyberpunk 2077', 
    description: 'Neon lights and high-tech future.', 
    promptModifier: 'as a futuristic cyberpunk character with cybernetic enhancements, neon city background, night time, pink and blue lighting, futuristic clothing, high tech.',
    icon: '🦾'
  },
  { 
    id: 'samurai', 
    name: 'Feudal Japan', 
    description: 'Samurai armor and cherry blossoms.', 
    promptModifier: 'as a samurai warrior in Feudal Japan, wearing intricate samurai armor, cherry blossoms falling, traditional temple background, cinematic lighting, epic composition.',
    icon: '🏯'
  },
  { 
    id: 'victorian', 
    name: 'Victorian', 
    description: 'Elegant suits and steam engines.', 
    promptModifier: 'as a Victorian era nobility, wearing steampunk accessories, foggy London street background, gas lamps, intricate clothing details, moody atmosphere.',
    icon: '🎩'
  },
  {
    id: '1980s',
    name: 'Retro 1980s',
    description: 'Neon, synths, and arcade vibes.',
    promptModifier: 'in the 1980s, wearing colorful retro fashion, neon grid background, vhs glitch effect, synthwave aesthetic, vibrant colors.',
    icon: '🕹️'
  },
  { 
    id: 'egypt', 
    name: 'Ancient Egypt', 
    description: 'Pharaohs and pyramids.', 
    promptModifier: 'as an Ancient Egyptian royalty, wearing gold jewelry and linen robes, pyramids in background, warm desert lighting, golden hour, majestic.',
    icon: '👁️'
  },
];

const App: React.FC = () => {
  const [step, setStep] = useState<AppStep>(AppStep.LANDING);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [selectedEra, setSelectedEra] = useState<Era | null>(null);
  const [processingState, setProcessingState] = useState<ProcessingState>('idle');
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [editPrompt, setEditPrompt] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleCapture = (imageData: string) => {
    setOriginalImage(imageData);
    setCurrentImage(imageData);
    setStep(AppStep.SELECT_ERA);
  };

  const handleTimeTravel = async (era: Era | null, promptOverride?: string) => {
    if (!originalImage) return;
    
    setProcessingState('generating');
    setStep(AppStep.PROCESSING);
    setErrorMsg(null);

    const basePrompt = "Transform the person in this image ";
    const modifier = promptOverride 
      ? `based on this description: ${promptOverride}. Keep facial features recognizable. Photorealistic.` 
      : era?.promptModifier || "";

    const finalPrompt = `${basePrompt} ${modifier}`;

    try {
      const generatedImage = await generateTimeTravelImage(originalImage, finalPrompt);
      setCurrentImage(generatedImage);
      setStep(AppStep.RESULT);
    } catch (error) {
      console.error(error);
      setErrorMsg("Time travel failed! The flux capacitor might be broken. Please try again.");
      setStep(AppStep.SELECT_ERA);
    } finally {
      setProcessingState('idle');
    }
  };

  const handleEditImage = async () => {
    if (!currentImage || !editPrompt) return;
    setProcessingState('editing');
    setErrorMsg(null);

    try {
      const newImage = await generateTimeTravelImage(currentImage, `Edit this image: ${editPrompt}. Maintain high quality.`);
      setCurrentImage(newImage);
      setEditPrompt('');
    } catch (error) {
      console.error(error);
      setErrorMsg("Edit failed. Please try a different prompt.");
    } finally {
      setProcessingState('idle');
    }
  };

  const downloadImage = () => {
    if (currentImage) {
      const link = document.createElement('a');
      link.href = currentImage;
      link.download = `chronosnap-${Date.now()}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const reset = () => {
    setStep(AppStep.LANDING);
    setOriginalImage(null);
    setCurrentImage(null);
    setSelectedEra(null);
    setCustomPrompt('');
    setErrorMsg(null);
  };

  // -- RENDER HELPERS --

  const renderLanding = () => (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center p-6 space-y-8 animate-fade-in">
      <div className="relative">
        <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full blur opacity-75 animate-pulse"></div>
        <div className="relative bg-slate-900 rounded-full p-6 ring-1 ring-white/10">
          <History size={64} className="text-indigo-400" />
        </div>
      </div>
      
      <div className="space-y-4 max-w-lg">
        <h1 className="text-5xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-indigo-200 via-purple-200 to-pink-200">
          ChronoSnap
        </h1>
        <p className="text-slate-400 text-lg">
          Step into our time machine. Take a photo and let AI transport you to any era in history—or the future.
        </p>
      </div>

      <Button onClick={() => setStep(AppStep.CAPTURE)} className="text-lg px-8 py-4">
        Start Time Travel
      </Button>
    </div>
  );

  const renderProcessing = () => (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8 animate-fade-in">
      <div className="w-24 h-24 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mb-8"></div>
      <h2 className="text-2xl font-bold text-white mb-2">
        {processingState === 'generating' ? 'Traveling through time...' : 'Developing temporal photograph...'}
      </h2>
      <p className="text-slate-400">Calibrating flux capacitor & generating paradox logs...</p>
    </div>
  );

  const renderSelectEra = () => (
    <div className="w-full max-w-4xl mx-auto p-4 animate-fade-in pb-24">
      <div className="flex items-center mb-6">
        <button onClick={() => setStep(AppStep.CAPTURE)} className="p-2 hover:bg-slate-800 rounded-full transition-colors">
          <ArrowLeft className="text-slate-400" />
        </button>
        <h2 className="text-2xl font-bold ml-4">Select Destination</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Preview */}
        <div className="space-y-4">
          <div className="aspect-[3/4] md:aspect-[4/3] rounded-2xl overflow-hidden bg-slate-800 border border-slate-700 relative shadow-xl">
             {originalImage && (
               <img src={originalImage} alt="Original" className="w-full h-full object-cover" />
             )}
             <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
               <span className="text-white text-sm font-medium">Source Subject</span>
             </div>
          </div>
        </div>

        {/* Options */}
        <div className="space-y-6 h-full overflow-y-auto pr-2 custom-scrollbar">
          {errorMsg && (
            <div className="p-4 bg-red-900/50 border border-red-700 text-red-200 rounded-xl">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 gap-3">
            {ERAS.map((era) => (
              <button
                key={era.id}
                onClick={() => {
                  setSelectedEra(era);
                  handleTimeTravel(era);
                }}
                className="flex items-center p-4 bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-indigo-500/50 rounded-xl transition-all group text-left"
              >
                <span className="text-4xl mr-4">{era.icon}</span>
                <div>
                  <h3 className="font-bold text-white group-hover:text-indigo-300 transition-colors">{era.name}</h3>
                  <p className="text-sm text-slate-400">{era.description}</p>
                </div>
              </button>
            ))}
          </div>

          <div className="border-t border-slate-700 pt-6">
            <label className="block text-sm font-medium text-slate-300 mb-2">Or enter a custom destination</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder="e.g. A space marine on Mars..."
                className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
              />
              <Button 
                onClick={() => handleTimeTravel(null, customPrompt)}
                disabled={!customPrompt.trim()}
                variant="secondary"
              >
                Go
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderResult = () => (
    <div className="w-full max-w-6xl mx-auto p-4 animate-fade-in pb-24">
       <div className="flex justify-between items-center mb-6">
        <div className="flex items-center">
          <Button variant="outline" onClick={reset} className="mr-4" icon={<RotateCcw size={16}/>}>
            Start Over
          </Button>
          <h2 className="text-2xl font-bold hidden sm:block">Timeline Result</h2>
        </div>
        <div className="flex gap-2">
           <Button variant="secondary" onClick={downloadImage} icon={<Download size={18} />}>
            Save Photo
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Image */}
        <div className="lg:col-span-2 space-y-4">
          <div className="relative aspect-[3/4] md:aspect-[4/3] bg-black rounded-2xl overflow-hidden shadow-2xl border border-slate-700 group">
             {currentImage && (
               <img src={currentImage} alt="Time Travel Result" className="w-full h-full object-contain" />
             )}
             {processingState === 'editing' && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-sm">
                  <div className="flex flex-col items-center">
                     <div className="w-10 h-10 border-4 border-white/30 border-t-white rounded-full animate-spin mb-2"></div>
                     <span className="text-white font-medium">Applying edits...</span>
                  </div>
                </div>
             )}
          </div>
        </div>

        {/* Sidebar Tools */}
        <div className="space-y-6">
          
          {/* Edit Tool */}
          <div className="bg-slate-800/50 rounded-2xl p-5 border border-slate-700">
            <h3 className="font-semibold text-white flex items-center mb-3">
              <Wand2 className="mr-2 text-purple-400" size={20} />
              Magic Edit
            </h3>
            <p className="text-xs text-slate-400 mb-3">
              Refine your timeline: "Add a hat", "Make it black and white", "Remove the background crowd"
            </p>
            <div className="flex flex-col gap-3">
              <textarea
                value={editPrompt}
                onChange={(e) => setEditPrompt(e.target.value)}
                placeholder="What would you like to change?"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none resize-none h-20"
              />
              <Button 
                onClick={handleEditImage} 
                disabled={!editPrompt.trim() || processingState !== 'idle'} 
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 border-none"
              >
                Apply Edit
              </Button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500/30">
      
      {/* Header */}
      <header className="absolute top-0 left-0 right-0 p-6 z-10 pointer-events-none">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className={`flex items-center gap-2 pointer-events-auto transition-opacity duration-300 ${step === AppStep.LANDING ? 'opacity-0' : 'opacity-100'}`}>
            <History className="text-indigo-500" />
            <span className="font-bold text-lg tracking-tight">ChronoSnap</span>
          </div>
        </div>
      </header>

      <main className="pt-20 px-4 pb-12">
        {step === AppStep.LANDING && renderLanding()}
        
        {step === AppStep.CAPTURE && (
          <div className="animate-fade-in flex flex-col items-center">
             <div className="flex items-center mb-8">
                <button onClick={() => setStep(AppStep.LANDING)} className="p-2 hover:bg-slate-800 rounded-full transition-colors absolute left-4 md:left-8 top-24 md:top-8 z-20">
                  <ArrowLeft className="text-slate-400" />
                </button>
                <h2 className="text-2xl font-bold">Take a Selfie</h2>
             </div>
             <CameraCapture onCapture={handleCapture} />
          </div>
        )}

        {step === AppStep.SELECT_ERA && renderSelectEra()}
        
        {step === AppStep.PROCESSING && renderProcessing()}
        
        {step === AppStep.RESULT && renderResult()}
      </main>

      {/* Styles for animations */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default App;