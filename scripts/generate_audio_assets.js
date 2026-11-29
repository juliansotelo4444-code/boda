import fs from 'fs';
import path from 'path';

// Helper para crear un buffer WAV PCM de 16-bit 44.1kHz
function createWavBuffer(sampleRate, samples) {
  const buffer = Buffer.alloc(44 + samples.length * 2);
  
  // RIFF chunk descriptor
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + samples.length * 2, 4);
  buffer.write('WAVE', 8);
  
  // fmt sub-chunk
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16); // Subchunk1Size
  buffer.writeUInt16LE(1, 20);  // AudioFormat (PCM = 1)
  buffer.writeUInt16LE(1, 22);  // NumChannels (Mono = 1)
  buffer.writeUInt32LE(sampleRate, 24); // SampleRate
  buffer.writeUInt32LE(sampleRate * 2, 28); // ByteRate
  buffer.writeUInt16LE(2, 32);  // BlockAlign
  buffer.writeUInt16LE(16, 34); // BitsPerSample
  
  // data sub-chunk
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

// 1. Quiebre de lacre (Wax Crack) ~ 150ms
const crackDuration = 0.18;
const crackLength = Math.floor(sampleRate * crackDuration);
const crackSamples = new Float32Array(crackLength);
for (let i = 0; i < crackLength; i++) {
  const t = i / sampleRate;
  const env = Math.exp(-t * 35);
  const noise = (Math.random() * 2 - 1) * env;
  const pop = Math.sin(2 * Math.PI * (350 - t * 1500) * t) * Math.exp(-t * 50);
  crackSamples[i] = (noise * 0.7 + pop * 0.5) * 0.8;
}
const crackWav = createWavBuffer(sampleRate, crackSamples);
fs.writeFileSync(path.join(targetDir, 'wax-crack.mp3'), crackWav);

// 2. Deslizamiento de papel (Paper Slide) ~ 400ms
const slideDuration = 0.45;
const slideLength = Math.floor(sampleRate * slideDuration);
const slideSamples = new Float32Array(slideLength);
let b0 = 0, b1 = 0;
for (let i = 0; i < slideLength; i++) {
  const t = i / sampleRate;
  const env = Math.sin((t / slideDuration) * Math.PI);
  const white = Math.random() * 2 - 1;
  b0 = 0.96 * b0 + white * 0.04;
  b1 = 0.88 * b1 + white * 0.12;
  slideSamples[i] = (b0 + b1) * env * 0.45;
}
const slideWav = createWavBuffer(sampleRate, slideSamples);
fs.writeFileSync(path.join(targetDir, 'paper-slide.mp3'), slideWav);

// 3. Canción de bodas ambiental (Harmonic chords en F Mayor) ~ 6 segundos en bucle suave
const songDuration = 6.0;
const songLength = Math.floor(sampleRate * songDuration);
const songSamples = new Float32Array(songLength);
// Notas: F3, A3, C4, E4, G4
const chord = [174.61, 220.00, 261.63, 329.63, 392.00];
for (let i = 0; i < songLength; i++) {
  const t = i / sampleRate;
  let sample = 0;
  chord.forEach((freq, idx) => {
    // Sutil vibrato y oscilación armónica suave
    const vibrato = 1 + 0.003 * Math.sin(2 * Math.PI * 4.5 * t);
    const sine = Math.sin(2 * Math.PI * (freq * vibrato) * t);
    const triangle = Math.asin(Math.sin(2 * Math.PI * freq * t)) * (2 / Math.PI);
    sample += (sine * 0.6 + triangle * 0.4) * (0.16 / (idx + 1));
  });
  // Envolvente suave con fade in y out para bucle sin clicks
  const loopEnv = Math.sin((t / songDuration) * Math.PI);
  songSamples[i] = sample * (0.8 + 0.2 * loopEnv);
}
const songWav = createWavBuffer(sampleRate, songSamples);
fs.writeFileSync(path.join(targetDir, 'wedding-song.mp3'), songWav);

console.log('Audio assets successfully generated in public/sounds: wax-crack.mp3, paper-slide.mp3, wedding-song.mp3');
