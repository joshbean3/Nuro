import { z } from 'zod';

export const GRADES = ['S', 'M', 'P', 'C', 'N', 'H'] as const;

export const studySchema = z.object({
  id: z.string().regex(/^(NP|HB|HT|SR|FA|DG|AD|VZ|CU)\d{2}$/),
  domain: z.string(),
  citation: z.string().min(10),
  year: z.number().int().min(1800).max(2100),
  doi: z.string().nullable(),
  type: z.string(),
  n: z.union([z.string(), z.number()]).nullable(),
  finding: z.string(),
  number: z.string().nullable(),
  grade: z.enum(GRADES),
  caveat: z.string().nullable(),
  oneLiner: z.string(),
  viz: z.string().nullable(),
  usedIn: z.array(z.string()).nullable(),
  source: z.string().nullable(),
  verify: z.boolean(),
});

export const libraryShape = z.object({
  meta: z.object({ name: z.string(), version: z.string(), rules: z.array(z.string()) }).loose(),
  studies: z.array(studySchema),
});

export type Study = z.infer<typeof studySchema>;

/** Conservative: anything with animal subjects gets the tag, even mixed human/animal work. */
export function isAnimalStudy(s: Pick<Study, 'type' | 'caveat'>): boolean {
  return /animal|\brats?\b|\bmice\b|\brabbits?\b/i.test(s.type);
}
