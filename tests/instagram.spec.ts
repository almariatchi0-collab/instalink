import { expect, test } from '@playwright/test';
import { createProfileLink } from '../src/utils/instagram';

const validInputs = [
  ['instagram', 'instagram'],
  ['  @NASA  ', 'nasa'],
  ['design.studio_1', 'design.studio_1'],
  ['https://www.instagram.com/Instagram/?igsh=abc#profile', 'instagram'],
  ['instagram.com/nasa', 'nasa'],
  ['www.instagram.com/nasa/', 'nasa'],
  ['http://m.instagram.com/nasa/', 'nasa'],
  ['https://instagram.com/%6Easa/', 'nasa'],
  ['a'.repeat(30), 'a'.repeat(30)],
  ['_', '_'],
];

for (const [input, expected] of validInputs) {
  test(`normalizes ${input}`, () => {
    expect(createProfileLink(input)).toEqual({
      ok: true,
      username: expected,
      url: `https://www.instagram.com/${expected}/`,
    });
  });
}

const invalidInputs = [
  '',
  '   ',
  '@',
  '@@nasa',
  'hello world',
  'حساب',
  'user-name',
  'a'.repeat(31),
  '.nasa',
  'nasa.',
  'na..sa',
  'https://evil.com/nasa/',
  'https://instagram.com.evil.com/nasa/',
  'https://user:pass@instagram.com/nasa/',
  'https://instagram.com/',
  'https://instagram.com/p/123/',
  'https://instagram.com/reel/123/',
  'https://instagram.com/stories/nasa/123/',
  'https://instagram.com/nasa/extra/',
  'https://instagram.com/%E0%A4%A/',
  'javascript:alert(1)',
  'accounts',
];

for (const input of invalidInputs) {
  test(`rejects ${JSON.stringify(input)}`, () => {
    const result = createProfileLink(input);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.length).toBeGreaterThan(10);
  });
}