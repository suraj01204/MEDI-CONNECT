import { PLATFORM_CONFIG } from '../config/platform';
import { Pharmacy, PharmacyRegistrationPayload } from '../types';

/**
 * Generates a deterministic prototype verification token for a registered pharmacy.
 * In production, replace with an HMAC-SHA256 signed JWT or single-use DB token.
 */
export function createVerificationToken(pharmacyId: string, slug: string): string {
  const raw = `${pharmacyId}:${slug}:mediconnect-verify`;
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    hash = (hash * 31 + raw.charCodeAt(i)) >>> 0;
  }
  return `mc_${hash.toString(36)}_${slug.slice(0, 8)}`;
}

export function isValidVerificationToken(
  pharmacyId: string,
  slug: string,
  token: string | null
): boolean {
  if (!token) return false;
  return token === createVerificationToken(pharmacyId, slug);
}

export function buildVerifyStoreUrl(pharmacy: Pharmacy): string {
  const token = createVerificationToken(pharmacy.id, pharmacy.slug);
  return `${window.location.origin}/verify-store?pharmacyId=${encodeURIComponent(
    pharmacy.id
  )}&token=${encodeURIComponent(token)}`;
}

export function buildVerificationMailtoUrl(
  pharmacy: Pharmacy,
  payload: PharmacyRegistrationPayload
): string {
  const verifyUrl = buildVerifyStoreUrl(pharmacy);
  const subject = `[MediConnect] Verify New Pharmacy: ${pharmacy.name} (${pharmacy.subdomain})`;
  const body = [
    `New Pharmacy Registration on MediConnect`,
    `========================================`,
    `Store Name: ${pharmacy.name}`,
    `Subdomain: ${pharmacy.subdomain}`,
    `Plan Selected: ${pharmacy.planId.toUpperCase()}`,
    `Owner Name: ${payload.ownerName}`,
    `Email: ${pharmacy.email}`,
    `Phone / WhatsApp: ${pharmacy.phone} / ${pharmacy.whatsapp}`,
    `Address: ${pharmacy.address}, ${pharmacy.area}, ${pharmacy.city}, ${pharmacy.state} - ${pharmacy.pinCode}`,
    ``,
    `Drug Licence No.: ${payload.drugLicenceNumber}`,
    `Licence Holder: ${payload.licenceHolderName} (${payload.licenceType})`,
    `Valid Until: ${payload.licenceValidUntil}`,
    ``,
    `Registered Pharmacist: ${payload.pharmacistName}`,
    `Registration No.: ${payload.pharmacistRegNumber} (${payload.stateCouncil})`,
    ``,
    `CLICK TO VERIFY & ACTIVATE THIS STORE:`,
    verifyUrl,
  ].join('\n');

  return `mailto:${PLATFORM_CONFIG.verificationEmail}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;
}

export interface EmailDispatchResult {
  sent: boolean;
  verifyUrl: string;
  mailtoUrl: string;
  recipient: string;
  detail: string;
}

/**
 * Dispatches pharmacy registration details + one-click Verify URL to issijaldiitalic@gmail.com
 * via FormSubmit AJAX endpoint, with mailto fallback if network/activation is pending.
 */
export async function dispatchVerificationEmail(
  pharmacy: Pharmacy,
  payload: PharmacyRegistrationPayload
): Promise<EmailDispatchResult> {
  const verifyUrl = buildVerifyStoreUrl(pharmacy);
  const mailtoUrl = buildVerificationMailtoUrl(pharmacy, payload);
  const recipient = PLATFORM_CONFIG.verificationEmail;

  try {
    const response = await fetch(`https://formsubmit.co/ajax/${recipient}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        _subject: `[MediConnect] Verify Pharmacy: ${pharmacy.name}`,
        _template: 'table',
        Store_Name: pharmacy.name,
        Subdomain: pharmacy.subdomain,
        Plan: pharmacy.planId.toUpperCase(),
        Owner: payload.ownerName,
        Email: pharmacy.email,
        Phone_WhatsApp: `${pharmacy.phone} / ${pharmacy.whatsapp}`,
        Address: `${pharmacy.address}, ${pharmacy.area}, ${pharmacy.city}, ${pharmacy.state} - ${pharmacy.pinCode}`,
        Drug_Licence_Number: payload.drugLicenceNumber,
        Licence_Holder: payload.licenceHolderName,
        Pharmacist_Name: payload.pharmacistName,
        Pharmacist_Reg_No: payload.pharmacistRegNumber,
        VERIFY_STORE_LINK: verifyUrl,
      }),
    });

    if (response.ok) {
      return {
        sent: true,
        verifyUrl,
        mailtoUrl,
        recipient,
        detail: `Verification email with store details & Verify link sent to ${recipient}.`,
      };
    }

    return {
      sent: false,
      verifyUrl,
      mailtoUrl,
      recipient,
      detail: `Email service returned status ${response.status}. Use the Verify button or Email App link below.`,
    };
  } catch {
    return {
      sent: false,
      verifyUrl,
      mailtoUrl,
      recipient,
      detail: `Could not reach external email relay from browser. Use the Verify button or Email App link below.`,
    };
  }
}
