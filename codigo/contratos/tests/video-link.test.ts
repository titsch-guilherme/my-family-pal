// RN-SAU-EXERCICIO-009: the links servico-saude and the web app accept for the family's exercise video.
import { describe, expect, it } from 'vitest';
import { normalizeVideoLink } from '../health/video-link.ts';

const KEPT = 'https://youtu.be/abc123XYZ_0';

describe('RN-SAU-EXERCICIO-009 link do vídeo da família', () => {
  it.each([
    'https://youtu.be/abc123XYZ_0',
    ' https://youtu.be/abc123XYZ_0?si=quem-compartilhou&t=30 ',
    'https://www.youtube.com/watch?v=abc123XYZ_0',
    'https://m.youtube.com/watch?list=PL1&v=abc123XYZ_0',
    'https://youtube.com/watch?v=abc123XYZ_0#t=10',
    'https://www.youtube.com/shorts/abc123XYZ_0?feature=share',
  ])('[RF-SAU-EXERCICIO-007] aceita e normaliza %s', (link) => {
    expect(normalizeVideoLink(link)).toBe(KEPT);
  });

  it.each([
    'https://example.com/video',
    'http://youtu.be/abc123XYZ_0',
    'youtu.be/abc123XYZ_0',
    'https://youtube.com.example.com/watch?v=abc123XYZ_0',
    'https://example.com/?u=https://youtu.be/abc123XYZ_0',
    'https://user@youtu.be/abc123XYZ_0',
    'https://youtu.be:8443/abc123XYZ_0',
    'https://youtu.be/curto',
    'https://youtu.be/',
    'https://www.youtube.com/@canal',
    'https://www.youtube.com/watch',
    'https://www.youtube.com/embed/abc123XYZ_0',
    'javascript:alert(1)',
    `https://youtu.be/abc123XYZ_0?x=${'a'.repeat(200)}`,
    '',
  ])('[RF-SAU-EXERCICIO-007] recusa %s', (link) => {
    expect(normalizeVideoLink(link)).toBeNull();
  });
});
