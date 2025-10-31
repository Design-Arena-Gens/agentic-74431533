const fs = require("fs");
const path = require("path");

const sampleRate = 44100;

function createWaveBuffer({ duration, segments }) {
  const totalSamples = Math.floor(duration * sampleRate);
  const data = new Int16Array(totalSamples);

  for (let i = 0; i < totalSamples; i++) {
    const time = i / sampleRate;
    let sample = 0;

    for (const { frequency, type, amplitude, phase, modulation } of segments) {
      const angle = 2 * Math.PI * frequency * time + (phase || 0);
      let value = 0;
      switch (type) {
        case "square":
          value = Math.sign(Math.sin(angle));
          break;
        case "saw":
          value = 2 * (time * frequency - Math.floor(0.5 + time * frequency));
          break;
        case "triangle":
          value = Math.asin(Math.sin(angle)) * (2 / Math.PI);
          break;
        case "noise":
          value = Math.random() * 2 - 1;
          break;
        default:
          value = Math.sin(angle);
          break;
      }
      if (modulation) {
        const modAngle = 2 * Math.PI * modulation.frequency * time;
        const mod = 1 + modulation.depth * Math.sin(modAngle);
        sample += amplitude * value * mod;
      } else {
        sample += amplitude * value;
      }
    }

    sample = Math.max(-1, Math.min(1, sample));
    data[i] = sample * 32767;
  }

  return createWavFile(data, sampleRate);
}

function createWavFile(samples, sampleRate) {
  const headerSize = 44;
  const buffer = Buffer.alloc(headerSize + samples.length * 2);
  const byteRate = sampleRate * 2;
  const blockAlign = 2;

  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + samples.length * 2, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(byteRate, 28);
  buffer.writeUInt16LE(blockAlign, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(samples.length * 2, 40);

  for (let i = 0; i < samples.length; i++) {
    buffer.writeInt16LE(samples[i], headerSize + i * 2);
  }

  return buffer;
}

const tracks = [
  {
    filename: "retro-groove.wav",
    duration: 15,
    segments: [
      { frequency: 100, type: "saw", amplitude: 0.35, modulation: { frequency: 2, depth: 0.2 } },
      { frequency: 50, type: "square", amplitude: 0.25, modulation: { frequency: 0.5, depth: 0.3 } },
      { frequency: 400, type: "triangle", amplitude: 0.15, modulation: { frequency: 7, depth: 0.4 } }
    ]
  },
  {
    filename: "star-chaser.wav",
    duration: 18,
    segments: [
      { frequency: 130, type: "saw", amplitude: 0.4, modulation: { frequency: 0.25, depth: 0.4 } },
      { frequency: 65, type: "square", amplitude: 0.2, modulation: { frequency: 1.5, depth: 0.3 } },
      { frequency: 520, type: "sine", amplitude: 0.12, modulation: { frequency: 6, depth: 0.5 } }
    ]
  },
  {
    filename: "midnight-drive.wav",
    duration: 20,
    segments: [
      { frequency: 80, type: "triangle", amplitude: 0.32, modulation: { frequency: 0.4, depth: 0.5 } },
      { frequency: 40, type: "saw", amplitude: 0.2, modulation: { frequency: 1, depth: 0.35 } },
      { frequency: 320, type: "sine", amplitude: 0.1, modulation: { frequency: 4, depth: 0.5 } }
    ]
  }
];

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function main() {
  const outDir = path.join(__dirname, "..", "public", "audio");
  ensureDir(outDir);

  for (const track of tracks) {
    const buffer = createWaveBuffer(track);
    const filePath = path.join(outDir, track.filename);
    fs.writeFileSync(filePath, buffer);
    console.log(`Generated ${track.filename}`);
  }
}

if (require.main === module) {
  main();
}
