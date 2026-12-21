'use client';

import { useRef, useState, type FormEvent } from 'react';
import { AlertCircle, EyeOff, Heart, LoaderCircle, ShieldCheck } from 'lucide-react';
import { formatRupiah, MIN_DONATION_AMOUNT, offerBjbForLargeDonation, validateContact } from '@/lib/format';
import { NominalSelector } from './NominalSelector';

const inputClass = 'mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#0F2747] outline-none transition';
const validClass = 'border-slate-200 focus:border-[#1554A8] focus:ring-2 focus:ring-[#1554A8]/15';
const invalidClass = 'border-rose-400 ring-2 ring-rose-100';

export function DonationFormCard({ campaignSlug, campaignTitle }: { campaignSlug: string; campaignTitle: string }) {
  const reviewRef = useRef<HTMLDialogElement>(null);
  const [selectedPreset, setSelectedPreset] = useState<number | null>(100_000);
  const [amount, setAmount] = useState(100_000);
  const [customInputText, setCustomInputText] = useState('100.000');
  const [nominalTouched, setNominalTouched] = useState(false);
  const [fullName, setFullName] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [contact, setContact] = useState('');
  const [prayer, setPrayer] = useState('');
  const [nameTouched, setNameTouched] = useState(false);
  const [contactTouched, setContactTouched] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const contactValidation = validateContact(contact);
  const offerBjb = offerBjbForLargeDonation(amount);
  const isNameValid = isAnonymous || fullName.trim().length >= 2;
  const isFormValid = Number.isSafeInteger(amount) && amount >= MIN_DONATION_AMOUNT && isNameValid && contactValidation.isValid;
  const nameError = nameTouched && !isNameValid;
  const contactError = contactTouched && contactValidation.errorMessage;

  function handleSelectPreset(value: number) {
    setSelectedPreset(value);
    setAmount(value);
    setCustomInputText(formatRupiah(value, false));
    setNominalTouched(true);
  }

  function handleCustomInputChange(formattedText: string, value: number) {
    setSelectedPreset(null);
    setCustomInputText(formattedText);
    setAmount(value);
    setNominalTouched(true);
  }

  function reviewDonation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting || reviewRef.current?.open) return;
    if (!isFormValid) {
      event.currentTarget.scrollIntoView({
        block: 'start',
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      });
      return;
    }
    setError('');
    reviewRef.current?.showModal();
  }

  async function confirmDonation(paymentMethod?: 'BJB') {
    if (!reviewRef.current?.open || !isFormValid || isSubmitting) return;
    reviewRef.current.close();
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/donations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaign_slug: campaignSlug,
          donor_name: fullName.trim(),
          is_anonymous: isAnonymous,
          donor_email: contactValidation.type === 'email' ? contact.trim() : undefined,
          donor_phone: contactValidation.type === 'whatsapp' ? contact.trim() : undefined,
          amount,
          payment_method: paymentMethod,
          message: prayer.trim(),
        }),
      });
      const data: { invoice_url?: string; error?: string; fields?: Record<string, string[]> } = await response.json();
      if (!response.ok || !data.invoice_url) {
        const fieldError = Object.values(data.fields ?? {}).flat()[0];
        setError(fieldError || data.error || 'Tautan pembayaran tidak tersedia. Silakan coba lagi.');
        setIsSubmitting(false);
        return;
      }
      window.location.assign(data.invoice_url);
    } catch {
      setError('Layanan pembayaran belum dapat dihubungi. Silakan coba lagi.');
      setIsSubmitting(false);
    }
  }

  return (
    <form id="form-donasi" aria-busy={isSubmitting} onSubmit={reviewDonation} noValidate
      className="scroll-mt-20 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
      <fieldset disabled={isSubmitting}>
        <NominalSelector
          amount={amount}
          selectedPreset={selectedPreset}
          customInputText={customInputText}
          touched={nominalTouched}
          onSelectPreset={handleSelectPreset}
          onCustomInputChange={handleCustomInputChange}
          onBlurCustomInput={() => setNominalTouched(true)}
        />

        <hr className="my-5 border-slate-100" />

        <div className="space-y-4">
          <h3 className="text-sm font-bold text-[#0F2747]">Data Donatur</h3>
          <div>
            <label htmlFor="donor-fullname" className="block text-xs font-semibold text-slate-600">
              Nama Lengkap {!isAnonymous && <span className="text-rose-500">*</span>}
            </label>
            <input id="donor-fullname" autoComplete="name" maxLength={100} required={!isAnonymous}
              value={isAnonymous ? 'Hamba Allah' : fullName} disabled={isAnonymous}
              onChange={(event) => setFullName(event.target.value)} onBlur={() => setNameTouched(true)}
              placeholder="Masukkan nama lengkap Anda" aria-invalid={nameError}
              aria-describedby={nameError ? 'donor-name-error' : undefined}
              className={`${inputClass} ${isAnonymous ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-500' : nameError ? invalidClass : validClass}`}
            />
            {nameError && <p id="donor-name-error" className="mt-1 text-xs text-rose-700">
              Nama minimal 2 karakter atau aktifkan opsi Hamba Allah.
            </p>}
            <label className="mt-2.5 flex cursor-pointer items-center justify-between gap-3 rounded-xl bg-slate-50 px-3.5 py-2.5">
              <span className="flex items-center gap-2 text-xs font-medium text-slate-700">
                <EyeOff className="h-4 w-4 shrink-0 text-[#1554A8]" aria-hidden="true" />
                Sembunyikan nama saya (Hamba Allah)
              </span>
              <input type="checkbox" checked={isAnonymous} onChange={(event) => setIsAnonymous(event.target.checked)}
                className="h-4 w-4 shrink-0 accent-[#1554A8]" />
            </label>
          </div>

          <div>
            <label htmlFor="donor-contact" className="block text-xs font-semibold text-slate-600">
              WhatsApp atau Email <span className="text-rose-500">*</span>
            </label>
            <input id="donor-contact" maxLength={254} required value={contact}
              onChange={(event) => setContact(event.target.value)} onBlur={() => setContactTouched(true)}
              placeholder="Contoh: 081234567890 atau nama@email.com" aria-invalid={Boolean(contactError)}
              aria-describedby={contactError ? 'donor-contact-error' : undefined}
              className={`${inputClass} ${contactError ? invalidClass : validClass}`}
            />
            {contactError && <p id="donor-contact-error" className="mt-1 text-xs text-rose-700">{contactError}</p>}
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="donor-prayer" className="block text-xs font-semibold text-slate-600">
                Tulis Doa & Dukungan (Opsional)
              </label>
              <span className="text-[11px] text-slate-600">{prayer.length}/280</span>
            </div>
            <textarea id="donor-prayer" rows={3} maxLength={280} value={prayer}
              onChange={(event) => setPrayer(event.target.value)}
              placeholder="Tuliskan doa untuk ditampilkan di riwayat donasi"
              className={`${inputClass} ${validClass} resize-y`}
            />
          </div>
        </div>
      </fieldset>

      {error && <p role="alert" className="mt-4 flex items-start gap-2 rounded-lg bg-rose-50 p-3 text-sm text-rose-800">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {error}
      </p>}
      <button type="submit" disabled={!isFormValid || isSubmitting}
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1554A8] px-3 py-3.5 text-sm font-extrabold text-white shadow-md transition hover:bg-[#104287] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-600 disabled:shadow-none">
        {isSubmitting ? <>
          <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> Membuat tautan pembayaran…
        </> : <>
          <Heart className="h-4 w-4 fill-current" aria-hidden="true" /> Sedekah Sekarang ({formatRupiah(amount)})
        </>}
      </button>
      <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-slate-600">
        <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
        Pilih metode pembayaran di Xendit Test Mode.
      </p>
      <dialog ref={reviewRef} aria-labelledby="review-title" aria-describedby="review-description"
        className="donation-review fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 text-[#0F2747] shadow-2xl backdrop:bg-[#0F2747]/55 sm:p-6">
        <div className="mb-4 flex size-11 items-center justify-center rounded-xl bg-[#EFF5FF] text-[#1554A8]">
          <ShieldCheck aria-hidden="true" className="size-6" />
        </div>
        <h2 id="review-title" className="text-xl font-bold">Periksa donasi Anda</h2>
        <p id="review-description" className="mt-1.5 text-sm leading-relaxed text-slate-600">
          Pastikan datanya benar sebelum memilih metode pembayaran di Xendit Test Mode.
        </p>
        <div className="my-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm font-medium">{campaignTitle}</p>
          <p className="mt-1 text-2xl font-bold text-[#1554A8]">{formatRupiah(amount)}</p>
          <dl className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 border-t border-slate-200 pt-3 text-sm">
            <dt className="text-slate-600">Donatur</dt>
            <dd className="text-right [overflow-wrap:anywhere]">{isAnonymous ? 'Hamba Allah' : fullName.trim()}</dd>
            <dt className="text-slate-600">{contactValidation.type === 'email' ? 'Email' : 'WhatsApp'}</dt>
            <dd className="text-right [overflow-wrap:anywhere]">{contact.trim()}</dd>
          </dl>
        </div>
        {offerBjb && <p className="mb-4 text-sm leading-relaxed text-slate-700">
          Nominal ini melebihi batas standar VA BNI sebesar Rp50 juta. Anda dapat menggunakan VA Bank BJB untuk nominal hingga Rp2 miliar.
        </p>}
        <div className="grid gap-2 sm:grid-cols-[auto_1fr]">
          <button type="button" onClick={() => reviewRef.current?.close()}
            className="rounded-xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            Ubah data
          </button>
          <button type="button" onClick={() => void confirmDonation(offerBjb ? 'BJB' : undefined)}
            className="rounded-xl bg-[#1554A8] px-4 py-3 text-sm font-bold text-white hover:bg-[#104287]">
            {offerBjb ? 'Lanjut dengan VA Bank BJB' : 'Lanjut ke pembayaran'}
          </button>
          {offerBjb && <button type="button" onClick={() => void confirmDonation()}
            className="rounded-xl px-4 py-2 text-sm font-semibold text-[#1554A8] hover:bg-blue-50 sm:col-span-2">
            Pilih metode lain di Xendit
          </button>}
        </div>
      </dialog>
    </form>
  );
}
