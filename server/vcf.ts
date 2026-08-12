export function generateVCF(contacts: any[]): string {
  const vcfLines: string[] = [];

  contacts.forEach((contact) => {
    vcfLines.push("BEGIN:VCARD");
    vcfLines.push("VERSION:3.0");

    vcfLines.push(`FN:${contact.name}`);
    vcfLines.push(`N:;${contact.name};;;`);
    vcfLines.push(`TEL;TYPE=CELL:${contact.phone || contact.phoneNumber}`);
    vcfLines.push(`UID:contact-${contact.id}-${Date.now()}`);
    vcfLines.push(`REV:${new Date().toISOString()}`);

    vcfLines.push("END:VCARD");
  });

  return vcfLines.join("\r\n") + "\r\n";
}

export function generateVCFContent(contacts: any[]): string {
  return generateVCF(contacts);
}

export function getVCFFilename(): string {
  const now = new Date();
  const timestamp = now.toISOString().split("T")[0];
  return `contactify-contacts-${timestamp}.vcf`;
}
