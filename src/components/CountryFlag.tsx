import React, { useState } from 'react';
import { WORLD_COUNTRIES } from '../data/userAccounts';

interface CountryFlagProps {
  countryCode?: string;
  countryName?: string;
  fallbackEmoji?: string;
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  alt?: string;
  besideName?: boolean;
}

/**
 * Extracts 2-letter ISO country code from Unicode Regional Indicator emoji (e.g., "🇵🇹" -> "PT")
 */
export const getCountryCodeFromEmoji = (emoji?: string): string | null => {
  if (!emoji) return null;
  const chars = Array.from(emoji);
  if (chars.length >= 2) {
    const cp1 = chars[0].codePointAt(0);
    const cp2 = chars[1].codePointAt(0);
    if (
      cp1 && cp1 >= 0x1f1e6 && cp1 <= 0x1f1ff &&
      cp2 && cp2 >= 0x1f1e6 && cp2 <= 0x1f1ff
    ) {
      return (
        String.fromCharCode(cp1 - 0x1f1e6 + 65) +
        String.fromCharCode(cp2 - 0x1f1e6 + 65)
      ).toUpperCase();
    }
  }
  return null;
};

const COMMON_COUNTRY_ALIASES: Record<string, string> = {
  'usa': 'US',
  'united states of america': 'US',
  'united states': 'US',
  'uk': 'GB',
  'united kingdom': 'GB',
  'uae': 'AE',
  'united arab emirates': 'AE',
  'south korea': 'KR',
  'korea': 'KR',
  'vietnam': 'VN',
  'czechia': 'CZ',
  'czech republic': 'CZ',
  'indonesia': 'ID',
  'indonesia (bali)': 'ID',
  'tanzania (zanzibar)': 'TZ',
  'french polynesia (tahiti)': 'PF',
  'french polynesia': 'PF',
  'turks and caicos islands': 'TC',
  'turks and caicos': 'TC',
  'st. kitts and nevis': 'KN',
  'turkey (turkiye)': 'TR',
  'honduras (roatán)': 'HN',
  'vatican city (rome enclave)': 'VA',
  'vatican city': 'VA',
  'jersey (channel islands)': 'JE',
  'jersey': 'JE',
  'guernsey (channel islands)': 'GG',
  'guernsey': 'GG',
  'isle of man': 'IM',
  'faroe islands': 'FO',
  'kosovo': 'XK',
  'moldova': 'MD',
  'venezuela (margarita island & mérida)': 'VE',
  'venezuela': 'VE',
  'saint barthélemy (st. barts)': 'BL',
  'st. barts': 'BL',
  'saint vincent and the grenadines': 'VC',
  'french guiana': 'GF',
  'montserrat': 'MS',
  'greenland': 'GL',
  'brunei darussalam': 'BN',
  'brunei': 'BN',
  'timor-leste (east timor)': 'TL',
  'timor-leste': 'TL',
  'east timor': 'TL',
  'myanmar (burma)': 'MM',
  'myanmar': 'MM',
  'burma': 'MM',
  'christmas island & cocos (keeling) islands': 'CX',
  'christmas island': 'CX',
};

// Size presets for standard usage
const SIZE_CLASSES: Record<NonNullable<CountryFlagProps['size']>, { container: string; text: string }> = {
  xs: { container: 'w-4 h-2.5', text: 'text-xs' },
  sm: { container: 'w-5 h-3.5', text: 'text-sm' },
  md: { container: 'w-6 h-4', text: 'text-base' },
  lg: { container: 'w-8 h-5.5', text: 'text-xl' },
  xl: { container: 'w-10 h-7', text: 'text-2xl' },
  '2xl': { container: 'w-14 h-9.5', text: 'text-4xl' },
};

/**
 * Universal CountryFlag component.
 * 
 * Windows PC operating systems (Windows 10, Windows 11) deliberately do not include
 * country flag glyphs in Segoe UI Emoji, causing standard Unicode flag emojis to display
 * as two-letter text or missing box glyphs on desktop computers.
 * 
 * This component renders crisp, high-DPI official flag graphics via FlagCDN with graceful
 * fallback to Unicode emoji / code pill, guaranteeing flags render consistently across
 * all desktop computers (Windows, Mac, Linux) and mobile devices (iOS, Android).
 */
export const CountryFlag: React.FC<CountryFlagProps> = ({
  countryCode,
  countryName,
  fallbackEmoji,
  className = '',
  size = 'md',
  alt,
  besideName=false,
}) => {
  const [hasError, setHasError] = useState(false);

  // Determine ISO 2-letter code
  let iso = (countryCode || '').trim().toUpperCase();
  let emoji = fallbackEmoji;

  if (!iso && countryName) {
    const cleanName = countryName.trim().toLowerCase();
    if (COMMON_COUNTRY_ALIASES[cleanName]) {
      iso = COMMON_COUNTRY_ALIASES[cleanName];
    } else {
      const match = WORLD_COUNTRIES.find(
        c => c.name.toLowerCase() === cleanName
      );
      if (match) {
        iso = match.code;
        if (!emoji) emoji = match.flag;
      }
    }
  }

  if (!iso && emoji) {
    iso = getCountryCodeFromEmoji(emoji) || '';
  }

  const label = alt || countryName || (iso ? `${iso} flag` : 'Country flag');
  const sizeConfig = SIZE_CLASSES[size];

  // If no valid ISO code can be deduced or if image failed to load, render fallback emoji
  if (besideName && (hasError || !/^[A-Z]{2}$/.test(iso))) return null;
  if (!iso || hasError) {
    return (
      <span
        role="img"
        aria-label={label}
        className={`inline-flex items-center justify-center select-none leading-none shrink-0 ${sizeConfig.text} ${className}`}
      >
        {fallbackEmoji || '🌍'}
      </span>
    );
  }

  const lowerIso = iso.toLowerCase();
  const cdnUrl = `https://flagcdn.com/w80/${lowerIso}.png`;
  const cdnUrl2x = `https://flagcdn.com/w160/${lowerIso}.png`;

  if(besideName)return <img src={cdnUrl} srcSet={cdnUrl2x+' 2x'} alt="" aria-hidden="true"
    loading="lazy" decoding="async" referrerPolicy="no-referrer"
    style={{display:'inline-block',height:'0.88em',width:'auto',verticalAlign:'-0.06em',borderRadius:'0.106em',boxShadow:'0 0 0 1px #162c4814'}}
    onError={()=>setHasError(true)}/>;
  return (
    <span
      className={`inline-flex items-center justify-center overflow-hidden shrink-0 select-none ${sizeConfig.container} ${className}`}
      title={label}
    >
      <img
        src={cdnUrl}
        srcSet={`${cdnUrl2x} 2x`}
        alt={label}
        loading="lazy"
        decoding="async"
        onError={() => setHasError(true)}
        className="w-full h-full object-cover rounded-xs"
      />
    </span>
  );
};
