"use server";

import { refresh } from "next/cache";
import { api, toFormData } from "./client";
import { siteUrl } from "./site-url";
import { runAction, type ActionResult } from "./errors";
import {
  APPLICATION_NOTES_MAX,
  applicationHref,
  enrollmentHref,
} from "@/constants/academy";
import type {
  AcademyPayChoice,
  BankTransfer,
  BankTransferResponse,
  ApplicationResponse,
  CourseApplication,
  Enrollment,
  EnrollmentResponse,
  InstantPayMethod,
} from "@/types/academy";
import {
  RECEIPT_MAX_BYTES,
  TRANSFER_REFERENCE_MAX,
  isAllowedReceipt,
  isIsoDate,
} from "@/lib/bank-transfer";

// The card gateway sends the customer back to return_url?checkout={id}.
const cardReturn = async (method: string, path: string) =>
  method === "online" ? { return_url: await siteUrl(path) } : {};

const trimNotes = (notes?: string) => {
  const value = notes?.trim().slice(0, APPLICATION_NOTES_MAX);
  return value ? { notes: value } : {};
};

// Applies to a course (POST /courses/{key}/applications). The API attaches
// the member documents already uploaded (POST /member/documents/{kind}): the
// ID; a missing medical certificate doesn't block it (EFA-240). Wallet and
// waived fees come back submitted; a card comes back pending_payment with
// the checkout to open; the desk leaves it pending_payment until staff
// record the fee. The same idempotency key on a retry gives back the same
// application. Refused with documents_required, application_exists,
// wallet_insufficient_balance or payment_method_unavailable; the message
// says which, in the page's language.
export async function applyToCourse(
  courseKey: string,
  values: { notes?: string; paymentMethod: AcademyPayChoice },
  idempotencyKey: string,
): Promise<ActionResult<CourseApplication>> {
  return runAction(async () => {
    const { data } = await api.post<ApplicationResponse>(
      `/v1/courses/${encodeURIComponent(courseKey)}/applications`,
      {
        ...trimNotes(values.notes),
        payment_method: values.paymentMethod,
        // The application's reference isn't known yet: the gateway comes
        // back to the list, which forwards to it (?checkout=).
        ...(await cardReturn(values.paymentMethod, "/my-courses")),
      },
      { headers: { "Idempotency-Key": idempotencyKey } },
    );
    return data.application;
  });
}

// Pays the approval fee of an application still pending_payment (POST
// /me/applications/{reference}/pay): the wallet at once, or a new card
// checkout (an open one is cancelled).
export async function payApplicationFee(
  reference: string,
  paymentMethod: InstantPayMethod,
  idempotencyKey: string,
): Promise<ActionResult<CourseApplication>> {
  return runAction(async () => {
    const { data } = await api.post<ApplicationResponse>(
      `/v1/me/applications/${encodeURIComponent(reference)}/pay`,
      {
        payment_method: paymentMethod,
        ...(await cardReturn(paymentMethod, applicationHref(reference))),
      },
      { headers: { "Idempotency-Key": idempotencyKey } },
    );
    if (paymentMethod === "wallet") refresh();
    return data.application;
  });
}

// Submits a rejected application again, free of charge (POST
// /me/applications/{reference}/resubmit). The current member documents are
// attached again, so replace the refused ones first.
export async function resubmitApplication(
  reference: string,
  notes?: string,
): Promise<ActionResult<CourseApplication>> {
  return runAction(async () => {
    const { data } = await api.post<ApplicationResponse>(
      `/v1/me/applications/${encodeURIComponent(reference)}/resubmit`,
      trimNotes(notes),
    );
    refresh();
    return data.application;
  });
}

// Enrolls from an approved application (POST
// /me/applications/{reference}/enroll): the course price split into
// `installments`, the first paid now (wallet), by card (checkout on
// installment 1) or at the desk. Refused with already_enrolled,
// installments_invalid, wallet_insufficient_balance, …
export async function enrollFromApplication(
  reference: string,
  values: { installments: number; paymentMethod: AcademyPayChoice },
  idempotencyKey: string,
): Promise<ActionResult<Enrollment>> {
  return runAction(async () => {
    const { data } = await api.post<EnrollmentResponse>(
      `/v1/me/applications/${encodeURIComponent(reference)}/enroll`,
      {
        installments: values.installments,
        payment_method: values.paymentMethod,
        // As for applying: the enrollment's reference isn't known yet.
        ...(await cardReturn(values.paymentMethod, "/my-courses")),
      },
      { headers: { "Idempotency-Key": idempotencyKey } },
    );
    return data.enrollment;
  });
}

// Pays the next unpaid installment (POST
// /me/enrollments/{reference}/installments/{number}/pay); paying an overdue
// one lifts the block.
export async function payInstallment(
  reference: string,
  number: number,
  paymentMethod: InstantPayMethod,
  idempotencyKey: string,
): Promise<ActionResult<Enrollment>> {
  return runAction(async () => {
    const { data } = await api.post<EnrollmentResponse>(
      `/v1/me/enrollments/${encodeURIComponent(reference)}/installments/${number}/pay`,
      {
        payment_method: paymentMethod,
        ...(await cardReturn(paymentMethod, enrollmentHref(reference))),
      },
      { headers: { "Idempotency-Key": idempotencyKey } },
    );
    if (paymentMethod === "wallet") refresh();
    return data.enrollment;
  });
}

// Sends a bank transfer for the next unpaid installment (POST
// /me/enrollments/{reference}/installments/{number}/bank-transfer,
// multipart): the receipt, transferred_on (not after today, UAE) and an
// optional transfer_reference. It waits for Finance (awaiting_confirmation);
// one open transfer per installment. The same idempotency key on a retry
// gives back the same transfer. Refused with transfer_pending,
// installment_out_of_order, installment_already_paid, enrollment_not_active,
// payment_method_unavailable (transfers switched off) or validation_failed
// (receipt, transferred_on); the message says which, in the page's language.
export async function sendBankTransfer(
  reference: string,
  number: number,
  formData: FormData,
  idempotencyKey: string,
): Promise<ActionResult<BankTransfer>> {
  return runAction(async () => {
    const receipt = formData.get("receipt");
    const transferredOn = formData.get("transferred_on");
    const transferReference = formData.get("transfer_reference");

    // The form checks these too; this guards direct calls to the action.
    if (
      !(receipt instanceof File) ||
      !isAllowedReceipt(receipt) ||
      receipt.size > RECEIPT_MAX_BYTES ||
      typeof transferredOn !== "string" ||
      !isIsoDate(transferredOn)
    ) {
      throw new Error("Invalid bank transfer");
    }

    const { data } = await api.post<BankTransferResponse>(
      `/v1/me/enrollments/${encodeURIComponent(reference)}/installments/${number}/bank-transfer`,
      toFormData({
        receipt,
        transferred_on: transferredOn,
        transfer_reference:
          typeof transferReference === "string"
            ? transferReference.trim().slice(0, TRANSFER_REFERENCE_MAX) ||
              undefined
            : undefined,
      }),
      { headers: { "Idempotency-Key": idempotencyKey } },
    );
    refresh();
    return data.transfer;
  });
}
