import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { spawn } from 'node:child_process';
import path from 'node:path';

function localNeuralTtsPlugin(): Plugin {
  return {
    name: 'local-neural-east-coast-tts',
    configureServer(server) {
      server.middlewares.use('/api/tts', (req, res) => {
        if (req.method === 'GET') {
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: true, voice: 'en-US-AvaNeural' }));
          return;
        }
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end('Method Not Allowed');
          return;
        }

        let body = '';
        req.on('data', (chunk) => {
          body += chunk.toString();
        });
        req.on('end', () => {
          try {
            const parsed = JSON.parse(body || '{}') as {
              text?: string;
              voice?: string;
              rate?: string;
            };
            const text = (parsed.text || '').trim();
            if (!text) {
              res.statusCode = 400;
              res.end('Missing text');
              return;
            }
            const allowedVoices = new Set([
              'en-US-EmmaMultilingualNeural',
              'en-US-AriaNeural',
              'en-US-AvaMultilingualNeural',
              'en-US-AvaNeural',
              'en-US-JennyNeural',
            ]);
            const voice = allowedVoices.has(parsed.voice || '')
              ? (parsed.voice as string)
              : 'en-US-EmmaMultilingualNeural';
            const rate = /^[+-]\d{1,2}%$/.test(parsed.rate || '')
              ? (parsed.rate as string)
              : '+6%';

            const scriptPath = path.resolve(process.cwd(), 'scripts', 'tts_cli.py');
            const proc = spawn('python', [scriptPath, voice, rate], {
              stdio: ['pipe', 'pipe', 'pipe'],
            });

            const chunks: Buffer[] = [];
            proc.stdout.on('data', (d: Buffer) => chunks.push(d));

            proc.on('close', (code) => {
              if (code === 0 && chunks.length > 0) {
                const audio = Buffer.concat(chunks);
                res.statusCode = 200;
                res.setHeader('Content-Type', 'audio/mpeg');
                res.setHeader('Cache-Control', 'no-store');
                res.end(audio);
              } else {
                res.statusCode = 500;
                res.end('TTS generation failed');
              }
            });

            proc.on('error', () => {
              res.statusCode = 500;
              res.end('Python TTS unavailable');
            });

            proc.stdin.write(text, 'utf-8');
            proc.stdin.end();
          } catch {
            res.statusCode = 400;
            res.end('Invalid JSON');
          }
        });
      });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), localNeuralTtsPlugin()],
  server: {
    port: 5173,
    host: true,
  },
});
