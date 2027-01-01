import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import test from 'node:test';
import ts from 'typescript';
import { founder } from '../src/data/businessContent.ts';
import { developmentStatus, founderContact, investorModels, pitchMedia, supportPriorities, technicalEvidence, validationPlan } from '../src/data/partnerContent.ts';
import { pitchCues } from '../src/data/pitchTranscript.ts';
import { uk } from '../src/i18n/uk.ts';
import { captionTimestamp, pitchWebVtt } from '../src/lib/pitch-captions.ts';
import { publicAssetPath } from '../src/lib/public-asset-path.ts';

const translated = (text: string) => {
  assert.ok(uk[text]?.trim(), `Missing Ukrainian translation: ${text}`);
};

test('partner, evidence, and founder copy has complete Ukrainian translations', () => {
  developmentStatus.forEach(({ title, label, items, boundary }) => [title, label, ...items, boundary].forEach(translated));
  investorModels.forEach(({ name, model, question }) => [name, model, question].forEach(translated));
  validationPlan.forEach(({ title, method, decision }) => [title, method, decision].forEach(translated));
  supportPriorities.forEach(({ title, detail }) => [title, detail].forEach(translated));
  technicalEvidence.forEach(({ title, detail, link }) => [title, detail, link].forEach(translated));
  Object.values(founder).forEach(translated);
});

test('new and updated interface labels never fall back to English in Ukrainian', () => {
  const components = ['Partnerships', 'AIArchitecture', 'HeroProductPreview', 'PreviewButton', 'Founder', 'PitchVideo', 'VisionFilm', 'SiteFooter', 'Navigation', 'Hero', 'FinalCTA', 'JourneyPreview'];
  for (const name of components) {
    const path = new URL(`../src/components/journey/${name}.tsx`, import.meta.url);
    const source = ts.createSourceFile(path.pathname, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const visit = (node: ts.Node) => {
      if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 't') {
        const argument = node.arguments[0];
        if (argument && ts.isStringLiteral(argument)) translated(argument.text);
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
});

test('investor deck interface copy is translated into Ukrainian', () => {
  const path = new URL('../src/components/InvestorDeck.tsx', import.meta.url);
  const source = ts.createSourceFile(path.pathname, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const visit = (node: ts.Node) => {
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 't') {
      const argument = node.arguments[0];
      if (argument && ts.isStringLiteral(argument)) translated(argument.text);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  ['Opening', 'The problem', 'The opportunity', 'What we’ve learned', 'Our solution', 'Product demo', 'How it works', 'Technology', 'Competitors', 'Business model', 'Roadmap', 'Vision', 'Founder', 'The ask'].forEach(translated);
});

test('new accelerator slide copy and comparison data have Ukrainian translations', () => {
  [
    'ACCELERATOR PRESENTATION', 'EARLY VALIDATION', 'What we’ve', 'learned so far.',
    'STUDENT INTERVIEWS', 'KEY FINDINGS', 'SURVEY', 'IN THEIR WORDS',
    '[FILL IN: number of student interviews]', '[FILL IN: key finding 1]', '[FILL IN: key finding 2]',
    '[FILL IN: survey size and result]', '[FILL IN: one anonymized quote]',
    'A structured practice journey.', 'Structured CBT-informed practice today; AI personalization later, within strict boundaries.',
    'PRODUCT DEMO', 'HOW IT WORKS', 'COMPETITORS', 'BUSINESS MODEL', 'THE VISION',
    'Not care or an emergency service.', 'Understand → Track → Reflect → Practice → Improve.',
    'A clear path from local prototype to carefully reviewed AI.', 'A clear wedge', 'in a crowded field.',
    'Named product comparison', 'DIMENSION', 'Focus', 'Experience structure', 'Personalization', 'Progress', 'Clinical evidence',
    'CBT-based emotional support', 'CBT-informed mood & anxiety support', 'Meditation, sleep & mental wellness',
    'CBT chatbot; legacy consumer app', 'Speaking-confidence practice', 'AI chat + guided exercises',
    'Conversational CBT exercises', 'Courses, meditations & coaching', 'Scripted, structured CBT dialogue',
    'Fixed-choice local-rules prototype', '[VERIFY: current personalization features]', '[VERIFY: current product availability]',
    'None today; constrained AI planned', 'Mood tracking', '[VERIFY: user-facing progress tools]',
    '[VERIFY: current access and tracking]', 'No saved progress', 'Peer-reviewed research reported by Wysa',
    'Stanford research publicly reported by Youper', '[VERIFY: evidence specific to listed programs]',
    '[VERIFY: study citations and current relevance]', 'No clinical validation claimed',
    'Based on public information; not a benchmark.', 'Primary hypothesis: university wellbeing pilot',
    'Buyer', 'University wellbeing or student-support team', 'Measure',
    'Usability, engagement, perceived usefulness, and safety signals', 'Duration', '[FILL IN: rough pilot duration]', 'Later options',
    'D2C subscription', 'Employers', 'Research partnerships', 'Months 0–2', 'Months 2–4', 'Months 4–6',
    'Learn & test', 'Review & refine', 'Prepare a pilot',
    'Student interviews: [FILL IN: target count]', 'Prototype usability tests: [FILL IN: target count]',
    'Clinical advisor onboarded: [FILL IN: date/role]', 'Privacy and safety review: [FILL IN: reviewer or target]',
    'University pilot proposal: [FILL IN: target date]', 'Pilot readiness: [FILL IN: measurable target]',
    'Building with a clinical advisor:', "[FILL IN: name/role or 'in conversation with ...']", 'No clinical qualification is claimed.',
    'What we claim, and what we don’t', 'EXISTS TODAY',
    'Local-rules prototype; no live AI; no stored data.', 'Constrained AI personalization; privacy-first architecture.',
    'RESEARCH VISION', 'Clinical review and validation.', 'THE ASK', 'What we’re', 'looking for.',
    'FUNDING / SUPPORT', '[FILL IN: amount and what it covers]', 'CLINICAL ADVISOR / REVIEWER',
    'Help shape safe, evidence-informed product decisions.', 'UNIVERSITY / USABILITY PARTNER',
    'Help test the prototype with adult students.', 'What you get in 6 months:',
    '[FILL IN: measurable milestone 1]', '[FILL IN: measurable milestone 2]', '[FILL IN: measurable milestone 3]',
    'Email the founder', 'Connect on LinkedIn',
  ].forEach(translated);
});

test('investor deck navigation and slide indices use the 14-slide order', () => {
  const source = readFileSync(new URL('../src/components/InvestorDeck.tsx', import.meta.url), 'utf8');
  assert.match(source, /Array\.from\(\{ length: 14 \}/);
  assert.match(source, /padStart\(2, '0'\)} \/ 14/);
  assert.match(source, /<i>\/<\/i> 14/);
  assert.deepEqual([...source.matchAll(/\{slide\((\d+),/g)].map(([, index]) => Number(index)), Array.from({ length: 14 }, (_, index) => index));
});

test('10-second cinematic concept film uses a real native source and never autoplays', () => {
  const video = new URL('../public/media/fearlessu-life-beyond-fear.mp4', import.meta.url);
  const videoBytes = readFileSync(video);
  assert.equal(videoBytes.toString('ascii', 4, 8), 'ftyp');
  assert.ok(videoBytes.length < 5_000_000);
  const poster = new URL('../public/media/fearlessu-life-beyond-fear-poster.webp', import.meta.url);
  assert.ok(statSync(poster).size < 300_000);
  assert.equal(readFileSync(poster).toString('ascii', 8, 12), 'WEBP');
  const component = readFileSync(new URL('../src/components/journey/VisionFilm.tsx', import.meta.url), 'utf8');
  assert.match(component, /preload="metadata"/);
  assert.match(component, /controls={started}/);
  assert.match(component, /<source src={videoPath} type="video\/mp4"/);
  assert.match(component, /playsInline/);
  assert.doesNotMatch(component, /autoPlay/);
  assert.doesNotMatch(component, /player\.src\s*=/);
});

test('founder pitch and interface recording use native MP4 sources with subtitle tracks', () => {
  for (const media of [pitchMedia, pitchMedia.walkthrough]) {
    const video = new URL(`../public${media.video}`, import.meta.url);
    assert.equal(readFileSync(video).toString('ascii', 4, 8), 'ftyp');
    for (const locale of ['en', 'uk'] as const) {
      const captions = new URL(`../public${media.captions[locale]}`, import.meta.url);
      assert.match(readFileSync(captions, 'utf8'), /^WEBVTT\r?\n/);
    }
  }
  const component = readFileSync(new URL('../src/components/journey/PitchVideo.tsx', import.meta.url), 'utf8');
  assert.match(component, /<source src={pitchVideoPath} type="video\/mp4"/);
  assert.match(component, /<source src={walkthroughVideoPath} type="video\/mp4"/);
  assert.match(component, /preload="metadata"/);
  assert.match(component, /id="interface-recording"/);
});

test('video library copy has complete Ukrainian translations', () => {
  const path = new URL('../src/components/VideoLibrary.tsx', import.meta.url);
  const source = ts.createSourceFile(path.pathname, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const visit = (node: ts.Node) => {
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 't') {
      const argument = node.arguments[0];
      if (argument && ts.isStringLiteral(argument)) translated(argument.text);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  ['The City Beyond Fear', 'Cinematic vision', 'The founder pitch', 'Current interface recording'].forEach(translated);
});

test('FearlessU city film uses the supplied MP4, translated copy, and native responsive controls', () => {
  const video = new URL('../public/media/fearlessu-city-beyond-fear.mp4', import.meta.url);
  const sourceVideo = new URL('../blender/city/preview/FearlessU_Cinematic_1080p60_Preview.mp4', import.meta.url);
  const header = readFileSync(video).subarray(0, 12);
  assert.equal(header.toString('ascii', 4, 8), 'ftyp');
  assert.ok(statSync(video).size < 100_000_000);
  assert.ok(statSync(sourceVideo).size > 0);

  const poster = new URL('../public/media/fearlessu-city-beyond-fear-poster.jpg', import.meta.url);
  assert.ok(statSync(poster).size < 500_000);
  assert.deepEqual(readFileSync(poster).subarray(0, 3), Buffer.from([0xff, 0xd8, 0xff]));

  const componentPath = new URL('../src/components/CityFilm.tsx', import.meta.url);
  const component = readFileSync(componentPath, 'utf8');
  assert.match(component, /publicAssetPath\('\/media\/fearlessu-city-beyond-fear\.mp4'\)/);
  assert.match(component, /controls\s+playsInline\s+preload="metadata"/);
  assert.doesNotMatch(component, /autoPlay/);
  const parsed = ts.createSourceFile(componentPath.pathname, component, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const visit = (node: ts.Node) => {
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 't') {
      const argument = node.arguments[0];
      if (argument && ts.isStringLiteral(argument)) translated(argument.text);
    }
    ts.forEachChild(node, visit);
  };
  visit(parsed);
});

test('public asset URLs include the configured export base path', () => {
  assert.equal(publicAssetPath('/ai-companion-hologram.webp', '/FearlessU-accelerator-presentation'), '/FearlessU-accelerator-presentation/ai-companion-hologram.webp');
  assert.equal(publicAssetPath('/ai-companion-hologram.webp', ''), '/ai-companion-hologram.webp');
  for (const asset of [
    '/media/fearlessu-life-beyond-fear.mp4',
    '/media/fearlessu-city-beyond-fear.mp4',
    '/media/fearlessu-city-beyond-fear-poster.jpg',
    pitchMedia.video,
    pitchMedia.walkthrough.video,
    pitchMedia.captions.en,
    pitchMedia.captions.uk,
    pitchMedia.walkthrough.captions.en,
    pitchMedia.walkthrough.captions.uk,
  ]) {
    assert.equal(publicAssetPath(asset, '/FearlessU-accelerator-presentation'), `/FearlessU-accelerator-presentation${asset}`);
  }
});

test('built, planned, and research capabilities have distinct explicit limits', () => {
  assert.deepEqual(developmentStatus.map(({ id }) => id), ['built', 'planned', 'research']);
  assert.match(developmentStatus[0].boundary, /No live AI/);
  assert.match(developmentStatus[1].label, /Not available yet/);
  assert.match(developmentStatus[1].boundary, /need validation/);
  assert.match(developmentStatus[2].label, /separate, long-term/);
  assert.match(developmentStatus[2].boundary, /No trauma processing or PTSD treatment/);
  assert.match(developmentStatus[2].boundary, /not validated therapies/);
  assert.match(validationPlan[3].method, /approvals before recruitment/);
});

test('contact links use only the founder-approved public addresses', () => {
  assert.equal(founderContact.email, 'vladkonrad11@gmail.com');
  assert.equal(founderContact.linkedin, 'https://www.linkedin.com/in/vladyslav-konrad');
  assert.equal(new URL(founderContact.linkedin).protocol, 'https:');
  assert.ok(!Object.values(founderContact).some((value) => value.includes('.example')));
});

test('the supplied pitch and founder portrait are small local assets', () => {
  const video = new URL(`../public${pitchMedia.video}`, import.meta.url);
  const bytes = readFileSync(video);
  assert.equal(bytes.toString('ascii', 4, 8), 'ftyp');
  assert.ok(bytes.length < 5_000_000);
  assert.ok(pitchMedia.durationSeconds >= 60 && pitchMedia.durationSeconds <= 90);
  for (const path of [pitchMedia.poster, '/media/vladyslav-konrad.jpg']) {
    const asset = new URL(`../public${path}`, import.meta.url);
    assert.ok(statSync(asset).size < 250_000);
    const image = readFileSync(asset);
    if (path.endsWith('.jpg')) {
      assert.deepEqual(image.subarray(0, 3), Buffer.from([0xff, 0xd8, 0xff]));
    } else {
      assert.equal(image.toString('ascii', 8, 12), 'WEBP');
    }
  }
});

test('both caption tracks cover the speech with ordered readable cues', () => {
  assert.ok(pitchCues.length >= 10);
  let previousEnd = 0;
  for (const cue of pitchCues) {
    assert.ok(cue.start >= previousEnd && cue.end > cue.start);
    assert.ok(cue.end <= pitchMedia.durationSeconds);
    for (const locale of ['en', 'uk'] as const) {
      assert.ok(cue[locale].length > 0 && !cue[locale].includes('-->'));
      assert.ok(cue[locale].split('\n').length <= 2);
      assert.ok(cue[locale].length / (cue.end - cue.start) < 25, `Caption too fast: ${cue[locale]}`);
    }
    previousEnd = cue.end;
  }
  assert.ok(pitchCues[0].start < 2 && previousEnd > 58);
});

test('exported WebVTT stays in sync with the bilingual transcript', () => {
  assert.equal(captionTimestamp(1.04), '00:00:01.040');
  assert.equal(captionTimestamp(61.233), '00:01:01.233');
  for (const locale of ['en', 'uk'] as const) {
    const file = new URL(`../public${pitchMedia.captions[locale]}`, import.meta.url);
    assert.equal(readFileSync(file, 'utf8').replace(/\r\n/g, '\n'), pitchWebVtt(locale), 'Run npm run captions after editing the transcript.');
  }
});

test('the current silent prototype walkthrough ships with valid local bilingual subtitles', () => {
  const videoPath = new URL(`../public${pitchMedia.walkthrough.video}`, import.meta.url);
  const video = readFileSync(videoPath);
  assert.equal(video.toString('ascii', 4, 8), 'ftyp');
  assert.ok(video.length < 800_000);
  assert.ok(pitchMedia.walkthrough.durationSeconds > 10 && pitchMedia.walkthrough.durationSeconds < 15);

  const posterPath = new URL(`../public${pitchMedia.walkthrough.poster}`, import.meta.url);
  const poster = readFileSync(posterPath);
  assert.ok(statSync(posterPath).size < 250_000);
  assert.equal(poster.toString('ascii', 8, 12), 'WEBP');

  for (const locale of ['en', 'uk'] as const) {
    const path = new URL(`../public${pitchMedia.walkthrough.captions[locale]}`, import.meta.url);
    const text = readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
    assert.match(text, /^WEBVTT\n/);
    const cues = text.split('\n').filter((line) => line.includes(' --> '));
    assert.equal(cues.length, 5);
    let previousEnd = 0;
    for (const cue of cues) {
      const [start, end] = cue.split(' --> ').map((stamp) => stamp.split(':').reduce((sum, part) => sum * 60 + Number(part), 0));
      assert.ok(start >= previousEnd && end > start);
      previousEnd = end;
    }
    assert.equal(previousEnd, pitchMedia.walkthrough.durationSeconds);
  }
});
