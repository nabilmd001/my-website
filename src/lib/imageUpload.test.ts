import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeScaledDimensions,
  getTargetDimensionsForFolder,
  resolveImageMimeType,
  sanitizeSvgMarkup,
  validateImageFileMeta,
} from './imageUpload';

test('resolveImageMimeType accepts MIME types and falls back to extension', () => {
  assert.equal(resolveImageMimeType('founder.jpg', 'image/jpg'), 'image/jpeg');
  assert.equal(resolveImageMimeType('director.PNG', ''), 'image/png');
  assert.equal(resolveImageMimeType('banner.webp', 'image/webp'), 'image/webp');
  assert.equal(resolveImageMimeType('logo.svg', ''), 'image/svg+xml');
  assert.equal(resolveImageMimeType('malware.exe', 'application/octet-stream'), '');
});

test('validateImageFileMeta enforces image formats and size ceilings', () => {
  assert.deepEqual(
    validateImageFileMeta({ name: 'portrait.jpg', type: 'image/jpeg', size: 512_000 }, 'leadership'),
    { mimeType: 'image/jpeg' },
  );

  assert.throws(
    () => validateImageFileMeta({ name: 'doc.pdf', type: 'application/pdf', size: 1024 }, 'leadership'),
    /Only JPG, PNG, WebP, or SVG/,
  );

  assert.throws(
    () => validateImageFileMeta({ name: 'huge.png', type: 'image/png', size: 11 * 1024 * 1024 }, 'leadership'),
    /exceeds the 10MB/,
  );

  assert.throws(
    () => validateImageFileMeta({ name: 'empty.png', type: 'image/png', size: 0 }, 'products'),
    /empty/,
  );
});

test('computeScaledDimensions preserves aspect ratio and targets 1920x768 for banners', () => {
  assert.deepEqual(getTargetDimensionsForFolder('banners'), { maxWidth: 1920, maxHeight: 768 });
  assert.deepEqual(computeScaledDimensions(1920, 768, 1920, 768), { width: 1920, height: 768 });
  assert.deepEqual(computeScaledDimensions(400, 400, 800, 800), { width: 400, height: 400 });
  assert.deepEqual(computeScaledDimensions(1600, 800, 800, 800), { width: 800, height: 400 });
  assert.deepEqual(computeScaledDimensions(1200, 2400, 800, 800), { width: 400, height: 800 });
  assert.deepEqual(computeScaledDimensions(2560, 1440, 1280, 720), { width: 1280, height: 720 });
});

test('sanitizeSvgMarkup strips scripts and inline event handlers', () => {
  const dirty = '<svg onload="alert(1)"><script>evil()</script><rect width="10" height="10" /></svg>';
  const cleaned = sanitizeSvgMarkup(dirty);
  assert.equal(cleaned.includes('<script'), false);
  assert.equal(cleaned.includes('onload='), false);
  assert.equal(cleaned.includes('<rect'), true);
});
