export type ProfileResult =
  | { ok: true; username: string; url: string }
  | { ok: false; error: string };

const nonProfilePaths = new Set([
  'accounts',
  'about',
  'api',
  'challenge',
  'developer',
  'direct',
  'directory',
  'emails',
  'explore',
  'legal',
  'oauth',
  'p',
  'privacy',
  'reel',
  'reels',
  'stories',
  'terms',
  'web',
]);

export function createProfileLink(input: string): ProfileResult {
  let username = input.trim();

  if (!username) {
    return { ok: false, error: 'اكتب اسم المستخدم أولاً، لننشئ لك الرابط.' };
  }

  const isUrl = /^(?:https?:\/\/|(?:www\.|m\.)?instagram\.com(?:\/|$))/i.test(username);

  if (isUrl) {
    try {
      const parsed = new URL(
        /^https?:\/\//i.test(username) ? username : `https://${username}`,
      );
      const supportedHost = ['instagram.com', 'www.instagram.com', 'm.instagram.com'];

      if (!supportedHost.includes(parsed.hostname.toLowerCase()) || parsed.username || parsed.password || parsed.port) {
        return { ok: false, error: 'استخدم رابط ملف شخصي من instagram.com فقط.' };
      }

      const segments = parsed.pathname.split('/').filter(Boolean);

      if (segments.length !== 1 || nonProfilePaths.has(segments[0].toLowerCase())) {
        return { ok: false, error: 'هذا ليس رابط ملف شخصي. أدخل اسم المستخدم أو رابط الحساب، وليس رابط منشور.' };
      }

      username = decodeURIComponent(segments[0]);
    } catch {
      return { ok: false, error: 'الرابط غير مكتمل. جرّب كتابة اسم المستخدم بدلاً منه.' };
    }
  } else {
    username = username.replace(/^@/, '');
  }

  if (!username) {
    return { ok: false, error: 'اكتب اسم المستخدم بعد علامة @.' };
  }

  if (username.length > 30) {
    return { ok: false, error: 'اسم المستخدم على إنستجرام لا يتجاوز 30 حرفاً.' };
  }

  if (!/^[a-zA-Z0-9._]+$/.test(username)) {
    return { ok: false, error: 'استخدم اسم الحساب بالإنجليزية، دون مسافات. يُسمح بالأرقام والنقطة والشرطة السفلية.' };
  }

  if (username.startsWith('.') || username.endsWith('.') || username.includes('..')) {
    return { ok: false, error: 'لا يمكن أن يبدأ الاسم أو ينتهي بنقطة، أو يحتوي على نقطتين متتاليتين.' };
  }

  username = username.toLowerCase();

  if (nonProfilePaths.has(username)) {
    return { ok: false, error: 'هذا اسم محجوز لصفحة في إنستجرام. أدخل اسم مستخدم صالحاً.' };
  }

  return {
    ok: true,
    username,
    url: `https://www.instagram.com/${username}/`,
  };
}