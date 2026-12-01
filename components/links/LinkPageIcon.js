import {
  FileText,
  Globe,
  Instagram,
  Linkedin,
  Mail,
  MessageCircle,
  Youtube,
} from 'lucide-react';

function FacebookIcon({size = 20}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M14 8h3V4h-3c-2.8 0-5 2.2-5 5v3H6v4h3v8h4v-8h3.2L17 12h-4V9c0-.6.4-1 1-1z" />
    </svg>
  );
}

function TikTokIcon({size = 20}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M14.5 3c.4 2.6 2.1 4.4 4.5 4.8v3.1c-1.5 0-2.9-.5-4.1-1.3v6.6c0 3.5-2.8 6.3-6.4 6.3S2 19.7 2 16.2c0-3.4 2.7-6.2 6.1-6.3v3.2c-1.6.1-2.9 1.4-2.9 3.1 0 1.7 1.4 3.1 3.1 3.1s3.1-1.4 3.1-3.1V3h3.1z" />
    </svg>
  );
}

function SnapchatIcon({size = 20}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 2c2.4 0 4.7 1.9 5.1 5.1.1.7.2 2.4.4 3 .3.8 1.1.9 1.7 1.1.5.2.9.4.7.8-.2.5-1.1.4-1.5.6-.7.3-.8 1-.5 1.6.6 1.2 2.3 1.7 3.1 1.9.4.1.5.5.2.8-1.3 1.2-3.1.4-4 .6-.7.1-1 1.1-2.3 1.6-1 .4-2 .3-2.9.3s-1.9.1-2.9-.3c-1.3-.5-1.6-1.5-2.3-1.6-.9-.2-2.7.6-4-.6-.3-.3-.2-.7.2-.8.8-.2 2.5-.7 3.1-1.9.3-.6.2-1.3-.5-1.6-.4-.2-1.3-.1-1.5-.6-.2-.4.2-.6.7-.8.6-.2 1.4-.3 1.7-1.1.2-.6.3-2.3.4-3C7.3 3.9 9.6 2 12 2z" />
    </svg>
  );
}

function WhatsAppIcon({size = 20}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M17.5 14.4c-.3-.2-1.8-.9-2-.9s-.5-.1-.7.2-.8 1-1 1.2-.4.2-.6.1c-1.7-.7-2.8-1.8-3.5-3.3-.1-.3 0-.4.1-.6l.5-.6c.1-.2.2-.3.2-.5s0-.4-.1-.5c-.1-.2-.7-1.7-.9-2.3s-.4-.5-.6-.5h-.5c-.2 0-.5.1-.8.4s-1 1-1 2.5 1.1 2.9 1.2 3.1c.2.3 2.1 3.3 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.2-.3-.2-.6-.4zM12.1 21h-.1A9.9 9.9 0 0 1 3.4 6.4 9.9 9.9 0 0 1 12 2.1a9.9 9.9 0 0 1 9.9 9.9 9.9 9.9 0 0 1-9.8 9zm8.3-9.9A8.3 8.3 0 0 0 12 2.8a8.3 8.3 0 0 0-7.2 12.5l.2.3-1.1 4 4.1-1.1.3.2a8.3 8.3 0 0 0 12.1-7.4z" />
    </svg>
  );
}

export function detectLinkIcon(link = {}) {
  const hay = `${link.id || ''} ${link.titleEn || ''} ${link.titleAr || ''} ${link.href || ''}`.toLowerCase();
  if (hay.includes('youtube') || hay.includes('youtu.be')) return 'youtube';
  if (hay.includes('tiktok')) return 'tiktok';
  if (hay.includes('snapchat') || hay.includes('snap')) return 'snapchat';
  if (hay.includes('facebook') || hay.includes('fb.com')) return 'facebook';
  if (hay.includes('instagram')) return 'instagram';
  if (hay.includes('linkedin')) return 'linkedin';
  if (hay.includes('whatsapp') || hay.includes('wa.me')) return 'whatsapp';
  if (hay.includes('mailto:') || hay.includes('@') || hay.includes('email') || hay.includes('mail')) return 'mail';
  if (hay.includes('pdf') || hay.includes('profile') || hay.includes('download')) return 'file';
  if (hay.includes('enquiry') || hay.includes('contact')) return 'message';
  return 'globe';
}

const ICONS = {
  youtube: Youtube,
  instagram: Instagram,
  linkedin: Linkedin,
  facebook: FacebookIcon,
  tiktok: TikTokIcon,
  snapchat: SnapchatIcon,
  whatsapp: WhatsAppIcon,
  mail: Mail,
  file: FileText,
  message: MessageCircle,
  globe: Globe,
};

export default function LinkPageIcon({link, size = 20}) {
  if (link?.thumb) {
    return <img src={link.thumb} alt="" />;
  }
  const key = detectLinkIcon(link);
  const Icon = ICONS[key] || Globe;
  return (
    <span className="asas-linkpage-icon" data-icon={key} aria-hidden="true">
      <Icon size={size} />
    </span>
  );
}
