export interface SocialLink {
  platform: string;
  url: string;
  labelZh: string;
  labelEn: string;
  icon?: string;
}

// Data-driven social links. Only confirmed public channels.
// Commander will provide verified list (FB, IG, YouTube, X, LINE) shortly.
export const SOCIAL_LINKS: SocialLink[] = [
  // Confirmed for ngo:
  {
    platform: 'YouTube',
    url: 'https://www.youtube.com/@wonderlandngo',
    labelZh: 'YouTube',
    labelEn: 'YouTube',
    icon: '📺',
  },
  // Pending verification:
  // { platform: 'Facebook', url: '...', labelZh: 'Facebook', labelEn: 'Facebook' },
];
