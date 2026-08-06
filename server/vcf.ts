import type { Contact } from "../drizzle/schema";

/**
 * Generates a VCF (vCard) file content from an array of contacts.
 * VCF format is a standard for storing contact information.
 */
export function generateVCF(contacts: Contact[]): string {
  const vcfLines: string[] = [];

  contacts.forEach((contact, index) => {
    vcfLines.push("BEGIN:VCARD");
    vcfLines.push("VERSION:3.0");

    // Use name as FN (formatted name) and N (structured name)
    // N format: LastName;FirstName;MiddleName;Prefix;Suffix
    // For simplicity, we'll put the full name in both FN and as FirstName in N
    vcfLines.push(`FN:${contact.name}`);
    vcfLines.push(`N:;${contact.name};;;`);

    // Add phone number
    vcfLines.push(`TEL;TYPE=CELL:${contact.phoneNumber}`);

    // Add a unique identifier
    vcfLines.push(`UID:contact-${contact.id}-${Date.now()}`);

    // Add revision timestamp
    vcfLines.push(`REV:${new Date().toISOString()}`);

    vcfLines.push("END:VCARD");
  });

  return vcfLines.join("\r\n") + "\r\n";
}

/**
 * Creates a filename for the VCF export with timestamp.
 */
export function getVCFFilename(): string {
  const now = new Date();
  const timestamp = now.toISOString().split("T")[0]; // YYYY-MM-DD
  return `contactify-contacts-${timestamp}.vcf`;
}
