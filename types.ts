export interface AvatarParams {
  gender: string;
  age: string;
  skinTone: string;
  bodyType: string;
  eyeColor: string;
  hairColor: string;
  eyebrowColor: string;
  eyeShape: string;
  eyebrowShape: string;
  hairStyle: string;
  lipShape: string;
  noseShape: string;
  additionalFeatures: string;
}

export interface Option {
    value: string;
    label: string;
}

export interface GeneratedImage {
    angle: string;
    url: string;
}
