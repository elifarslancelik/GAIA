import { Option } from './types';

export const GENDERS: Option[] = [
    { value: 'Female', label: 'Female' },
    { value: 'Male', label: 'Male' },
    { value: 'Non-binary', label: 'Other' },
];

export const SKIN_TONES: Option[] = [
    { value: 'Light', label: 'Light' },
    { value: 'Medium', label: 'Medium' },
    { value: 'Dark', label: 'Dark' },
];

export const BODY_TYPES: Option[] = [
    { value: 'Slim', label: 'Slim' },
    { value: 'Average', label: 'Average' },
    { value: 'Muscular', label: 'Muscular' },
    { value: 'Plus-size', label: 'Plus-size' },
];

export const EYE_COLORS: Option[] = [
    { value: 'Brown', label: 'Brown' },
    { value: 'Blue', label: 'Blue' },
    { value: 'Green', label: 'Green' },
    { value: 'Hazel', label: 'Hazel' },
    { value: 'Gray', label: 'Gray' },
    { value: 'Amber', label: 'Amber' },
];

export const HAIR_COLORS: Option[] = [
    { value: 'Black', label: 'Black' },
    { value: 'Brown', label: 'Brown' },
    { value: 'Blonde', label: 'Blonde' },
    { value: 'Red', label: 'Red' },
    { value: 'Gray', label: 'Gray' },
    { value: 'White', label: 'White' },
];

export const EYE_SHAPES: Option[] = [
    { value: 'Almond', label: 'Almond' },
    { value: 'Round', label: 'Round' },
    { value: 'Hooded', label: 'Hooded' },
    { value: 'Monolid', label: 'Monolid' },
    { value: 'Upturned', label: 'Upturned' },
    { value: 'Downturned', label: 'Downturned' },
];

export const EYEBROW_SHAPES: Option[] = [
    { value: 'Arched', label: 'Arched' },
    { value: 'Straight', label: 'Straight' },
    { value: 'Curved', label: 'Curved' },
    { value: 'Rounded', label: 'Rounded' },
];

export const HAIR_STYLES: Option[] = [
    { value: 'Short and straight', label: 'Short, Straight' },
    { value: 'Long and curly', label: 'Long, Curly' },
    { value: 'Buzz cut', label: 'Buzz Cut' },
    { value: 'Bob cut', label: 'Bob Cut' },
    { value: 'Ponytail', label: 'Ponytail' },
    { value: 'Braids', label: 'Braids' },
    { value: 'Wavy shoulder-length', label: 'Wavy, Shoulder-length' },
];

export const LIP_SHAPES: Option[] = [
    { value: 'Full', label: 'Full' },
    { value: 'Thin', label: 'Thin' },
    { value: 'Heart-shaped', label: 'Heart-shaped' },
    { value: 'Downward-turned', label: 'Downward-turned' },
];

export const NOSE_SHAPES: Option[] = [
    { value: 'Button', label: 'Button' },
    { value: 'Straight', label: 'Straight' },
    { value: 'Roman', label: 'Roman' },
    { value: 'Upturned', label: 'Upturned' },
    { value: 'Wide', label: 'Wide' },
];

export const ANGLES: Option[] = [
    { value: 'Front View', label: 'Front' },
    { value: '3/4 View', label: '3/4 View' },
    { value: 'Left Profile', label: 'Left Profile' },
    { value: 'Right Profile', label: 'Right Profile' },
];

// Constants for 360° Preview
const buildPreviewAngles = (frames: number): string[] => {
    const angles: string[] = [];
    if (frames <= 0) return angles;
    const step = 360 / frames;
    for (let i = 0; i < frames; i++) {
        const angle = i * step;
        if (angle === 0) angles.push('Front View');
        else if (angle === 90) angles.push('Right Profile');
        else if (angle === 180) angles.push('Back View');
        else if (angle === 270) angles.push('Left Profile');
        else if (angle > 0 && angle < 90) angles.push(`Front view turned ${angle.toFixed(1)} degrees right`);
        else if (angle > 90 && angle < 180) angles.push(`Right profile turned ${(angle - 90).toFixed(1)} degrees towards back`);
        else if (angle > 180 && angle < 270) angles.push(`Back view turned ${(angle - 180).toFixed(1)} degrees right`);
        else if (angle > 270 && angle < 360) angles.push(`Left profile turned ${(angle - 270).toFixed(1)} degrees towards front`);
    }
    return angles;
};

export const PREVIEW_FRAMES = 16;
export const PREVIEW_ANGLES = buildPreviewAngles(PREVIEW_FRAMES);
