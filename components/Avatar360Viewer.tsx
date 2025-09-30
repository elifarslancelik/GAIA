import React, { useRef, useCallback, useEffect } from 'react';

interface Avatar360ViewerProps {
    images: string[];
    frames: number;
    currentIndex: number;
    onIndexChange: (index: number) => void;
}

const Avatar360Viewer: React.FC<Avatar360ViewerProps> = ({ images, frames, currentIndex, onIndexChange }) => {
    const [isDragging, setIsDragging] = React.useState(false);
    const dragStartX = useRef(0);
    const wrapperRef = useRef<HTMLDivElement>(null);

    // Preload images for smoother experience
    useEffect(() => {
        images.forEach(src => {
            const img = new Image();
            img.src = src;
        });
    }, [images]);

    const handleDragStart = useCallback((clientX: number) => {
        setIsDragging(true);
        dragStartX.current = clientX;
    }, []);

    const handleDragMove = useCallback((clientX: number) => {
        if (!isDragging || !wrapperRef.current) return;

        // Adjust sensitivity based on the container width
        const sensitivity = wrapperRef.current.clientWidth / frames / 2;
        const dx = clientX - dragStartX.current;

        if (Math.abs(dx) > sensitivity) {
            const direction = dx > 0 ? -1 : 1; // Invert for natural drag direction
            const newIndex = (currentIndex + direction + frames) % frames;
            onIndexChange(newIndex);
            dragStartX.current = clientX;
        }
    }, [isDragging, frames, currentIndex, onIndexChange]);

    const handleDragEnd = useCallback(() => {
        setIsDragging(false);
    }, []);

    // Mouse event handlers
    const onMouseDown = (e: React.MouseEvent) => { e.preventDefault(); handleDragStart(e.clientX); };
    const onMouseMove = (e: React.MouseEvent) => { e.preventDefault(); handleDragMove(e.clientX); };
    const onMouseUp = () => handleDragEnd();
    const onMouseLeave = () => handleDragEnd();

    // Touch event handlers
    const onTouchStart = (e: React.TouchEvent) => handleDragStart(e.touches[0].clientX);
    const onTouchMove = (e: React.TouchEvent) => handleDragMove(e.touches[0].clientX);
    const onTouchEnd = () => handleDragEnd();

    const currentImage = images[currentIndex] || null;

    return (
        <div className="w-full relative">
             <div 
                ref={wrapperRef}
                className={`w-full aspect-[3/4] relative select-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'} bg-gray-700/50 rounded-lg flex items-center justify-center`}
                onMouseDown={onMouseDown}
                onMouseMove={onMouseMove}
                onMouseUp={onMouseUp}
                onMouseLeave={onMouseLeave}
                onTouchStart={onTouchStart}
                onTouchMove={onTouchMove}
                onTouchEnd={onTouchEnd}
            >
                {images.length > 0 && currentImage ? (
                    <img
                        src={currentImage}
                        alt={`Avatar frame ${currentIndex + 1}`}
                        className="w-full h-full object-contain rounded-lg pointer-events-none"
                        draggable="false"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                         <svg className="w-12 h-12 text-gray-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                    </div>
                )}
                 <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/50 text-white text-xs px-2 py-1 rounded-full pointer-events-none">
                    {images.length > 0 ? `${currentIndex + 1} / ${frames}` : 'Loading Preview...'}
                </div>
            </div>
        </div>
    );
};

export default Avatar360Viewer;
