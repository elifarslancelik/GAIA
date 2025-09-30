
import React, { useState, useCallback } from 'react';
import { AvatarParams, Option, GeneratedImage } from './types';
import * as C from './constants';
import { generateAvatar } from './services/geminiService';
import FormField from './components/FormField';
import Avatar360Viewer from './components/Avatar360Viewer';

const initialAvatarParams: AvatarParams = {
  gender: C.GENDERS[0].value,
  age: '25',
  skinTone: C.SKIN_TONES[0].value,
  bodyType: C.BODY_TYPES[0].value,
  eyeColor: C.EYE_COLORS[0].value,
  hairColor: C.HAIR_COLORS[0].value,
  eyebrowColor: C.HAIR_COLORS[0].value,
  eyeShape: C.EYE_SHAPES[0].value,
  eyebrowShape: C.EYEBROW_SHAPES[0].value,
  hairStyle: C.HAIR_STYLES[0].value,
  lipShape: C.LIP_SHAPES[0].value,
  noseShape: C.NOSE_SHAPES[0].value,
  additionalFeatures: '',
};

type MimeType = 'image/jpeg' | 'image/png' | 'image/webp';

const ToggleButtonGroup: React.FC<{
  options: Option[];
  selectedValue: string;
  name: keyof AvatarParams;
  onChange: (name: keyof AvatarParams, value: string) => void;
}> = ({ options, selectedValue, name, onChange }) => (
  <div className="flex space-x-2 bg-gray-800 p-1 rounded-lg">
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        onClick={() => onChange(name, option.value)}
        className={`w-full py-2 px-4 text-sm font-medium rounded-md transition-colors duration-200 ${
          selectedValue === option.value
            ? 'bg-indigo-600 text-white shadow'
            : 'bg-transparent text-gray-300 hover:bg-gray-700'
        }`}
      >
        {option.label}
      </button>
    ))}
  </div>
);

const App: React.FC = () => {
  const [avatarParams, setAvatarParams] = useState<AvatarParams>(initialAvatarParams);
  const [selectedAngles, setSelectedAngles] = useState<string[]>([C.ANGLES[0].value]);
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionCharacterId, setSessionCharacterId] = useState<number | null>(null);
  const [downloadingState, setDownloadingState] = useState<{[key: string]: boolean}>({});
  
  // State for 360° Preview
  const [is360Mode, setIs360Mode] = useState<boolean>(false);
  const [previewFrames, setPreviewFrames] = useState<GeneratedImage[]>([]);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [currentPreviewIndex, setCurrentPreviewIndex] = useState(0);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setAvatarParams((prev) => ({ ...prev, [name]: value }));
  }, []);
  
  const handleToggleButtonChange = useCallback((name: keyof AvatarParams, value: string) => {
    setAvatarParams((prev) => ({...prev, [name]: value }));
  }, []);

  const handleAngleChange = (angleValue: string) => {
    setSelectedAngles(prev =>
      prev.includes(angleValue)
        ? prev.filter(a => a !== angleValue)
        : [...prev, angleValue]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!is360Mode && selectedAngles.length === 0) {
      setError("Please select at least one angle.");
      return;
    }
    
    setIsLoading(true);
    setError(null);
    setGeneratedImages([]);
    setPreviewFrames([]);
    setGenerationProgress(0);
    setCurrentPreviewIndex(0);

    const characterId = Math.floor(Math.random() * 1_000_000_000);
    setSessionCharacterId(characterId);

    if (is360Mode) {
      try {
        const frames: GeneratedImage[] = [];
        for (let i = 0; i < C.PREVIEW_ANGLES.length; i++) {
          const angle = C.PREVIEW_ANGLES[i];
          const url = await generateAvatar(avatarParams, angle, characterId, 'image/jpeg');
          frames.push({ angle, url });
          setPreviewFrames([...frames]);
          setGenerationProgress(((i + 1) / C.PREVIEW_ANGLES.length) * 100);
        }
      } catch (err: any) {
        setError(err.message || 'An unexpected error occurred during 360° preview generation.');
      } finally {
        setIsLoading(false);
      }
    } else {
      try {
        const promises = selectedAngles.map(angle => 
          generateAvatar(avatarParams, angle, characterId, 'image/jpeg').then(url => ({ angle, url }))
        );
        const results = await Promise.all(promises);
        setGeneratedImages(results);
      } catch (err: any) {
        setError(err.message || 'An unexpected error occurred during generation.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleDownload = async (angle: string, mimeType: MimeType) => {
    if (!sessionCharacterId) {
        setError("Character ID not found. Please generate images first.");
        return;
    }
    const downloadKey = `${angle}-${mimeType}`;
    setDownloadingState(prev => ({ ...prev, [downloadKey]: true }));
    setError(null);
    try {
        const url = await generateAvatar(avatarParams, angle, sessionCharacterId, mimeType);
        const link = document.createElement('a');
        link.href = url;
        const fileExtension = mimeType.split('/')[1];
        const fileName = `avatar-${angle.toLowerCase().replace(/ /g, '_')}-${sessionCharacterId}.${fileExtension}`;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    } catch (err: any) {
        setError(`Failed to download ${angle}: ${err.message}`);
    } finally {
        setDownloadingState(prev => ({ ...prev, [downloadKey]: false }));
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-6xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-white tracking-tight">AI Avatar Generator</h1>
          <p className="mt-2 text-lg text-gray-400">Craft your digital self with photorealistic detail from multiple angles.</p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <form onSubmit={handleSubmit} className="lg:col-span-2 bg-gray-800/50 p-6 rounded-2xl shadow-lg space-y-6 backdrop-blur-sm border border-gray-700 self-start">
            {/* General Section */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold border-b border-gray-600 pb-2">General</h2>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Gender</label>
                <ToggleButtonGroup options={C.GENDERS} selectedValue={avatarParams.gender} name="gender" onChange={handleToggleButtonChange} />
              </div>
              <div>
                <label htmlFor="age" className="block text-sm font-medium text-gray-300 mb-1">Age</label>
                <input type="number" id="age" name="age" value={avatarParams.age} onChange={handleInputChange} min="1" max="120" className="block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"/>
              </div>
               <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Skin Tone</label>
                <ToggleButtonGroup options={C.SKIN_TONES} selectedValue={avatarParams.skinTone} name="skinTone" onChange={handleToggleButtonChange} />
              </div>
              <FormField label="Body Type" name="bodyType" value={avatarParams.bodyType} options={C.BODY_TYPES} onChange={handleInputChange} />
            </div>

            {/* Face Details Section */}
            <div className="space-y-4">
                <h2 className="text-xl font-semibold border-b border-gray-600 pb-2">Face Details</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField label="Eye Color" name="eyeColor" value={avatarParams.eyeColor} options={C.EYE_COLORS} onChange={handleInputChange} />
                  <FormField label="Eye Shape" name="eyeShape" value={avatarParams.eyeShape} options={C.EYE_SHAPES} onChange={handleInputChange} />
                  <FormField label="Hair Color" name="hairColor" value={avatarParams.hairColor} options={C.HAIR_COLORS} onChange={handleInputChange} />
                  <FormField label="Hair Style" name="hairStyle" value={avatarParams.hairStyle} options={C.HAIR_STYLES} onChange={handleInputChange} />
                  <FormField label="Eyebrow Color" name="eyebrowColor" value={avatarParams.eyebrowColor} options={C.HAIR_COLORS} onChange={handleInputChange} />
                  <FormField label="Eyebrow Shape" name="eyebrowShape" value={avatarParams.eyebrowShape} options={C.EYEBROW_SHAPES} onChange={handleInputChange} />
                  <FormField label="Lip Shape" name="lipShape" value={avatarParams.lipShape} options={C.LIP_SHAPES} onChange={handleInputChange} />
                  <FormField label="Nose Shape" name="noseShape" value={avatarParams.noseShape} options={C.NOSE_SHAPES} onChange={handleInputChange} />
                </div>
            </div>

             {/* Additional Features */}
            <div>
              <label htmlFor="additionalFeatures" className="block text-sm font-medium text-gray-300 mb-1">Additional Features</label>
              <textarea id="additionalFeatures" name="additionalFeatures" value={avatarParams.additionalFeatures} onChange={handleInputChange} rows={3} placeholder="e.g., freckles, scar on left cheek, wearing glasses" className="block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"/>
            </div>
            
            {/* Generation Mode */}
            <div className="space-y-4">
                <label htmlFor="360-toggle" className="flex items-center justify-between bg-gray-700/50 p-3 rounded-lg cursor-pointer">
                    <span className="font-medium text-gray-300">Enable 360° Preview</span>
                    <div className="relative inline-flex items-center">
                        <input type="checkbox" id="360-toggle" className="sr-only peer" checked={is360Mode} onChange={() => setIs360Mode(!is360Mode)} />
                        <div className="w-11 h-6 bg-gray-600 rounded-full peer peer-focus:ring-4 peer-focus:ring-indigo-800 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                    </div>
                </label>

                <div className={`transition-opacity duration-300 ${is360Mode ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Generation Angles</label>
                  <div className="grid grid-cols-2 gap-2">
                    {C.ANGLES.map(angle => (
                      <label key={angle.value} className={`flex items-center space-x-2 p-2 rounded-md cursor-pointer transition-colors ${selectedAngles.includes(angle.value) ? 'bg-indigo-600/50' : 'bg-gray-700/50 hover:bg-gray-700'}`}>
                        <input type="checkbox" checked={selectedAngles.includes(angle.value)} onChange={() => handleAngleChange(angle.value)} className="h-4 w-4 rounded bg-gray-600 border-gray-500 text-indigo-600 focus:ring-indigo-500"/>
                        <span className="text-sm">{angle.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
            </div>

            <button type="submit" disabled={isLoading} className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-400 disabled:cursor-not-allowed transition-all duration-200">
              {isLoading && (<svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>)}
              {isLoading ? (is360Mode ? `Generating 360° Preview...` : `Generating...`) : 'Generate Avatar'}
            </button>
          </form>

          <div className="lg:col-span-3 flex flex-col items-center justify-start bg-gray-800/50 p-6 rounded-2xl shadow-lg border border-gray-700 min-h-[400px]">
            {error && <div className="text-center text-red-400 bg-red-900/50 p-4 rounded-lg w-full mb-4"><p className="font-semibold">Operation Failed</p><p>{error}</p></div>}
            
            {!isLoading && generatedImages.length === 0 && previewFrames.length === 0 && !error && (
              <div className="flex-grow flex items-center justify-center text-center text-gray-500">
                <p>Your generated avatars will appear here.</p>
              </div>
            )}
            
            {is360Mode ? (
              <div className="w-full max-w-md mx-auto flex flex-col gap-4">
                {isLoading && (
                  <div className="w-full text-center">
                    <div className="w-full bg-gray-700 rounded-full h-2.5 mb-2"><div className="bg-indigo-600 h-2.5 rounded-full" style={{ width: `${generationProgress}%` }}></div></div>
                    <p className="text-sm text-gray-400">Generating frame {previewFrames.length} of {C.PREVIEW_FRAMES}...</p>
                  </div>
                )}
                <Avatar360Viewer images={previewFrames.map(f => f.url)} frames={C.PREVIEW_FRAMES} currentIndex={currentPreviewIndex} onIndexChange={setCurrentPreviewIndex} />
                {!isLoading && previewFrames.length === C.PREVIEW_FRAMES && (
                  <div className="bg-gray-800 p-3 rounded-lg space-y-3">
                    <p className="text-center text-gray-300 text-md font-semibold">{previewFrames[currentPreviewIndex]?.angle || 'Current View'}</p>
                    <div className="space-y-2 text-xs">
                      {(['image/png', 'image/jpeg', 'image/webp'] as const).map(mimeType => {
                        const format = mimeType.split('/')[1].toUpperCase();
                        const angle = previewFrames[currentPreviewIndex].angle;
                        const isDownloading = downloadingState[`${angle}-${mimeType}`];
                        return (
                          <button key={mimeType} onClick={() => handleDownload(angle, mimeType)} disabled={isDownloading} className="w-full flex justify-center items-center py-2 px-3 border border-gray-600 rounded-md shadow-sm font-medium text-white bg-gray-700 hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-wait transition-colors">
                            {isDownloading ? (<><svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg><span>Downloading...</span></>) : `Download Frame as ${format}`}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-6">
                {isLoading && selectedAngles.map(angle => (
                  <div key={angle} className="w-full aspect-[3/4] bg-gray-700 rounded-lg animate-pulse flex flex-col items-center justify-center p-4">
                      <svg className="w-12 h-12 text-gray-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                      <p className="mt-2 text-gray-500 text-sm">Generating {angle}...</p>
                  </div>
                ))}

                {generatedImages.map(({ angle, url }) => (
                  <div key={angle} className="space-y-3">
                    <img src={url} alt={`Generated Avatar - ${angle}`} className="w-full h-auto object-contain rounded-lg shadow-2xl border-2 border-gray-700" />
                    <div className="bg-gray-800 p-3 rounded-lg space-y-3">
                       <p className="text-center text-gray-300 text-md font-semibold">{angle}</p>
                       <div className="space-y-2 text-xs">
                         {(['image/png', 'image/jpeg', 'image/webp'] as const).map(mimeType => {
                           const format = mimeType.split('/')[1].toUpperCase();
                           const isDownloading = downloadingState[`${angle}-${mimeType}`];
                           return (
                              <button key={mimeType} onClick={() => handleDownload(angle, mimeType)} disabled={isDownloading} className="w-full flex justify-center items-center py-2 px-3 border border-gray-600 rounded-md shadow-sm font-medium text-white bg-gray-700 hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-wait transition-colors">
                                {isDownloading ? (<><svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg><span>Downloading...</span></>) : `Download as ${format}`}
                              </button>
                           )
                         })}
                         <button disabled title="3D model generation coming soon!" className="w-full py-2 px-3 border border-gray-700 rounded-md font-medium text-gray-500 bg-gray-800 cursor-not-allowed">Download as GLB</button>
                         <button disabled title="Video generation coming soon!" className="w-full py-2 px-3 border border-gray-700 rounded-md font-medium text-gray-500 bg-gray-800 cursor-not-allowed">Download as MP4</button>
                       </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
