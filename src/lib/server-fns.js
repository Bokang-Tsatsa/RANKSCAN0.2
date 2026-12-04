import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const emailPattern = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

const assessmentSchema = z.object({
  name: z.string().trim().min(2).max(120),
  company: z.string().trim().min(1).max(160),
  website: z.string().trim().max(200).optional().default(""),
  email: z.string().trim().min(5).max(160).regex(emailPattern),
  phone: z.string().trim().max(40).optional().default(""),
  industry: z.string().trim().max(80).optional().default(""),
  companySize: z.string().trim().max(40).optional().default(""),
  goal: z.string().trim().min(5).max(2000),
  additional: z.string().trim().max(2000).optional().default(""),
});

export const submitGrowthAssessment = createServerFn({ method: "POST" })
  .validator(assessmentSchema)
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const record = await base44.asServiceRole.entities.ContactSubmission.create({
      name: data.name,
      company: data.company,
      website: data.website,
      email: data.email,
      phone: data.phone,
      industry: data.industry,
      company_size: data.companySize,
      goal: data.goal,
      additional_info: data.additional,
      source: "website_contact_form",
      status: "new",
    });

    return { ok: true, reference: String(record.id).slice(-6).toUpperCase() };
  });

export const subscribeNewsletter = createServerFn({ method: "POST" })
  .validator(
    z.object({
      email: z.string().trim().min(5).max(160).regex(emailPattern),
    })
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const email = data.email.toLowerCase();

    const existing = await base44.asServiceRole.entities.NewsletterSubscriber.filter({ email }, { limit: 1 });
    const items = Array.isArray(existing) ? existing : existing?.items || [];

    if (items.length === 0) {
      await base44.asServiceRole.entities.NewsletterSubscriber.create({ email, status: "subscribed" });
    }

    return { ok: true };
  });