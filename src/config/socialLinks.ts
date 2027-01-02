export interface SocialLink {
  platform: string;
  url: string;
  labelZh: string;
  labelEn: string;
  icon?: string;
  locales?: ('zh' | 'en')[];
}

// Data-driven social links. Only confirmed public channels as of 2027-01-02 16:37.
// Per CMD-20270102-123.
export const SOCIAL_LINKS: SocialLink[] = [
  // Chinese homepage
  {
    platform: 'Facebook',
    url: 'https://www.facebook.com/profile.php?id=61597676403322',
    labelZh: 'Facebook',
    labelEn: 'Facebook',
    icon: '📘',
    locales: ['zh'],
  },
  {
    platform: 'YouTube',
    url: 'https://www.youtube.com/@wonderlandngo',
    labelZh: 'YouTube',
    labelEn: 'YouTube',
    icon: '📺',
    locales: ['zh'],
  },
  {
    platform: 'LINE',
    url: 'https://lin.ee/ODOOP7C',
    labelZh: 'LINE 官方帳號',
    labelEn: 'LINE Official',
    icon: '💬',
    locales: ['zh'],
  },
  // English homepage
  {
    platform: 'YouTube',
    url: 'https://www.youtube.com/@havenofhope_ngo',
    labelZh: 'YouTube',
    labelEn: 'YouTube',
    icon: '📺',
    locales: ['en'],
  },
];
