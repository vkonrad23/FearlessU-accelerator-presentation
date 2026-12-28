import { execFileSync } from 'node:child_process';
import { readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const frames = resolve(process.env.RENDER_DIR || 'artifacts/ancient-frames');
const images = readdirSync(frames).filter((name) => /^frame-\d{4}\.png$/.test(name)).sort();
if (images.length !== 16) throw new Error('Render the 16 frames before encoding.');
const manifest = join(frames, 'frames.txt');
writeFileSync(manifest, images.map((name) => `file '${name}'\nduration 0.25\n`).join('') + `file '${images.at(-1)}'\n`);
const ffmpeg = (args) => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: 'inherit' });
ffmpeg(['-i', join(frames, images[0]), '-c:v', 'libwebp', '-quality', '88', 'public/media/ancient-vision.webp']);
ffmpeg(['-f', 'concat', '-safe', '0', '-i', manifest, '-vf', 'fps=24,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '22', '-movflags', '+faststart', '-an', 'public/media/ancient-vision.mp4']);
