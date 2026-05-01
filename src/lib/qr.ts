/** Generate the string embedded in a ticket QR */
export function ticketQRContent(ticketId: string): string {
  return `ATOM-PARKING:${ticketId}`
}
