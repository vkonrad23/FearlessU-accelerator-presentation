import { execFileSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const media = join(root, 'public', 'media');
const source = join(media, 'fearlessu-city-beyond-fear.mp4');
const video = join(media, 'alexander-cover.mp4');
const poster = join(media, 'alexander-cover-poster.webp');
const grade = 'crop=1440:1080:240:0,scale=1440:1080:flags=lanczos,fps=30,eq=contrast=1.06:saturation=0.88:brightness=-0.02,colorbalance=rs=0.04:gs=0.018:bs=-0.025,vignette=PI/5,noise=alls=1:allf=t+u';
const posterGrade = 'crop=1440:1080:240:0,scale=1448:1086:flags=lanczos,eq=contrast=1.06:saturation=0.88:brightness=-0.02,colorbalance=rs=0.04:gs=0.018:bs=-0.025,vignette=PI/5';
const ffmpeg = (args) => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { cwd: root, stdio: 'inherit' });

ffmpeg(['-ss', '44', '-i', source, '-t', '6', '-vf', grade, '-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-profile:v', 'high', '-level', '4.2', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', video]);
ffmpeg(['-ss', '44', '-i', source, '-frames:v', '1', '-vf', posterGrade, '-quality', '86', poster]);
