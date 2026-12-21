export const MIN_DONATION_AMOUNT = 10_000;

// Standard same-bank and interbank limits published by Xendit's Indonesia Help Center.
export function offerBjbForLargeDonation(amount: number) {
  return amount > 50_000_000 && amount <= 2_000_000_000;
}

export function formatRupiah(amount: number, withPrefix = true): string {
  const safeAmount = Number.isFinite(amount) ? Math.max(0, Math.floor(amount)) : 0;
  const formatted = new Intl.NumberFormat('id-ID').format(safeAmount);
  return withPrefix ? `Rp ${formatted}` : formatted;
}

export function parseDigitsOnly(value: string): number {
  const cleaned = value.replace(/\D/g, '');
  if (!cleaned) return 0;
  const parsed = Number.parseInt(cleaned, 10);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function calculateProgress(collected: number, target: number): {
  rawPercentage: number;
  visualPercentage: number;
  formattedPercentage: string;
} {
  if (target <= 0) {
    return {
      rawPercentage: 0,
      visualPercentage: 0,
      formattedPercentage: '0%',
    };
  }
  const rawPercentage = (collected / target) * 100;
  const visualPercentage = Math.min(100, Math.max(0, rawPercentage));
  const formattedPercentage =
    rawPercentage > 0 && rawPercentage < 10
      ? `${rawPercentage.toFixed(2).replace('.', ',')}%`
      : `${Math.round(rawPercentage)}%`;

  return {
    rawPercentage,
    visualPercentage,
    formattedPercentage,
  };
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'HA';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function isDonationPhone(input: string): boolean {
  return /^(?:\+62|62|0)8[1-9][0-9]{6,10}$/.test(input.replace(/[\s-]/g, ''));
}

export function formatDonationDate(date: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta',
  }).format(new Date(date));
}

export function validateContact(input: string): {
  isValid: boolean;
  type: 'whatsapp' | 'email' | null;
  errorMessage: string | null;
} {
  const trimmed = input.trim();
  if (!trimmed) {
    return {
      isValid: false,
      type: null,
      errorMessage: 'Nomor WhatsApp atau alamat email wajib diisi untuk bukti donasi.',
    };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (emailRegex.test(trimmed)) {
    return { isValid: true, type: 'email', errorMessage: null };
  }

  if (isDonationPhone(trimmed)) {
    return { isValid: true, type: 'whatsapp', errorMessage: null };
  }

  return {
    isValid: false,
    type: null,
    errorMessage: 'Masukkan nomor WhatsApp aktif (contoh: 08123456789) atau email yang valid.',
  };
}
