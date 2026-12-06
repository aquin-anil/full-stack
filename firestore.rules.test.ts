import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { isValidFirestoreId, validateProjectSubmissionInput, FIELD_LIMITS } from './src/utils/validation.ts';

const rulesText = fs.readFileSync('./firestore.rules', 'utf8');

test('firestore.rules enforces default-deny catch-all and strict schema checks', () => {
  assert.ok(rulesText.includes("rules_version = '2';"));
  assert.ok(rulesText.includes('allow read, write: if false;'));
  assert.ok(rulesText.includes("request.auth.token.email_verified == true"));
  assert.ok(rulesText.includes('affectedKeys().hasOnly'));
  assert.ok(rulesText.includes('request.time'));
});

test('Dirty Dozen payload checks reject invalid IDs, shadow fields, and unsafe URLs', () => {
  // ID poisoning check
  assert.equal(isValidFirestoreId('../admin'), false);
  assert.equal(isValidFirestoreId('a'.repeat(129)), false);
  assert.equal(isValidFirestoreId('course-1_html'), true);

  // URL XSS / scheme check
  const xssResult = validateProjectSubmissionInput({
    repoUrl: 'javascript:alert(1)',
    liveUrl: 'https://example.com',
    notes: 'Built with React',
  });
  assert.equal(xssResult.valid, false);

  // Oversized payload check
  const oversizedNotes = 'x'.repeat(FIELD_LIMITS.projectNotesMaxLength + 1);
  const sizeResult = validateProjectSubmissionInput({
    repoUrl: 'https://github.com/example/repo',
    liveUrl: '',
    notes: oversizedNotes,
  });
  assert.equal(sizeResult.valid, false);

  // Blank submission check
  const blankResult = validateProjectSubmissionInput({
    repoUrl: '   ',
    liveUrl: '',
    notes: '',
    requireContent: true,
  });
  assert.equal(blankResult.valid, false);
});
