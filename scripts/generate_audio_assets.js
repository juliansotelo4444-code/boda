import fs from 'fs';
import path from 'path';

// Helper para crear un buffer WAV PCM de 16-bit 44.1kHz mono
function createWavBuffer(sampleRate, samples) {
  const buffer = Buffer.alloc(44 + samples.length * 2);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + samples.length * 2, 4);
  buffer.write('WAVE', 8);

  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);

  buffer.write('data', 36);
  buffer.writeUInt32LE(samples.length * 2, 40);

  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    const int16 = s < 0 ? s * 0x8000 : s * 0x7FFF;
    buffer.writeInt16LE(Math.floor(int16), 44 + i * 2);
  }

  return buffer;
}

const sampleRate = 44100;
const targetDir = path.resolve('public/sounds');
if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

// 1. Quiebre orgánico de lacre (Wax Crack) ~ 200ms (doble micro-chasquido + resonancia)
const crackDuration = 0.22;
const crackLength = Math.floor(sampleRate * crackDuration);
const crackSamples = new Float32Array(crackLength);
for (let i = 0; i < crackLength; i++) {
  const t = i / sampleRate;
  // Primer micro-quiebre en t=0, segundo en t=0.042s
  const env1 = Math.exp(-t * 48);
  const t2 = Math.max(0, t - 0.042);
  const env2 = t >= 0.042 ? Math.exp(-t2 * 38) * 0.85 : 0;

  const noise1 = (Math.random() * 2 - 1) * env1;
  const noise2 = (Math.random() * 2 - 1) * env2;
  const pop1 = Math.sin(2 * Math.PI * (420 - t * 1800) * t) * Math.exp(-t * 65);
  const pop2 = t >= 0.042 ? Math.sin(2 * Math.PI * (520 - t2 * 1900) * t2) * Math.exp(-t2 * 55) : 0;

  crackSamples[i] = Math.tanh((noise1 * 0.55 + pop1 * 0.45 + noise2 * 0.65 + pop2 * 0.5) * 0.75);
}
fs.writeFileSync(path.join(targetDir, 'wax-crack.mp3'), createWavBuffer(sampleRate, crackSamples));

// 2. Deslizamiento suave de papel de algodón (Paper Slide) ~ 480ms
const slideDuration = 0.48;
const slideLength = Math.floor(sampleRate * slideDuration);
const slideSamples = new Float32Array(slideLength);
let b0 = 0;
let b1 = 0;
let b2 = 0;
for (let i = 0; i < slideLength; i++) {
  const t = i / sampleRate;
  const env = Math.pow(Math.sin((t / slideDuration) * Math.PI), 0.75);
  const white = Math.random() * 2 - 1;
  b0 = 0.965 * b0 + white * 0.035;
  b1 = 0.89 * b1 + white * 0.11;
  b2 = 0.74 * b2 + white * 0.08;
  slideSamples[i] = Math.tanh((b0 * 0.6 + b1 * 0.5 + b2 * 0.25) * env * 0.52);
}
fs.writeFileSync(path.join(targetDir, 'paper-slide.mp3'), createWavBuffer(sampleRate, slideSamples));

console.log('Foley audio assets generated successfully in public/sounds: wax-crack.mp3, paper-slide.mp3');

