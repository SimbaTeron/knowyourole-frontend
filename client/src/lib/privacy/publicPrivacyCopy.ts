import { ANONYMOUS_RESULT_RETENTION_DAYS, DELETION_ON_REQUEST_DAYS } from "@/lib/privacy/retentionPolicy";

/**
 * Plain-language privacy sentences shared by public pages.
 * Keep these aligned with the live routes, cron, and production email settings.
 */

export const ANONYMOUS_RETENTION_SENTENCE =
  `Quiz results that are not linked to an account are deleted automatically after ${ANONYMOUS_RESULT_RETENTION_DAYS} days.`;

export const ACCOUNT_RETENTION_SENTENCE =
  "If a result is linked to an account, it stays until that account or result is deleted.";

export const DELETION_REQUEST_SENTENCE =
  `A school, parent, guardian, or student can ask us to delete a result by emailing info@whatcareerfits.com. Include the result link or session ID if you have it, because results have no name to search by. We complete deletion requests within ${DELETION_ON_REQUEST_DAYS} days.`;

export const RESULT_EMAIL_SENTENCE =
  "The results page has an optional “Email this result” form. Result-email delivery is not available right now, so sending that form does not save an email address and does not send a message. If delivery is turned on later, we would store the address only to send that one summary. The form is not used for marketing. Students under 13 should not enter an email address.";

export const STORED_EMAIL_SENTENCE =
  "If an email address was saved with a result request, we keep it until it is deleted with that result or you ask us to delete it. We do not delete the address automatically just because a message was sent.";
