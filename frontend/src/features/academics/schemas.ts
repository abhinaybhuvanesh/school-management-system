
import { z } from 'zod'

const dateSchema = z
  .string()
  .min(1, 'This date is required.')
  .regex(
    /^\d{4}-\d{2}-\d{2}$/,
    'Enter a valid date.',
  )
  .refine((value) => {
    const date = new Date(`${value}T00:00:00`)
    return (
      !Number.isNaN(date.getTime()) &&
      date.toISOString().slice(0, 10) === value
    )
  }, 'Enter a valid calendar date.')

export const academicYearSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, 'Academic year name is required.')
      .max(50, 'Academic year name cannot exceed 50 characters.'),

    startDate: dateSchema,

    endDate: dateSchema,
  })
  .refine(
    (values) => values.endDate > values.startDate,
    {
      message: 'End date must be later than start date.',
      path: ['endDate'],
    },
  )

export type AcademicYearFormValues = z.infer<
  typeof academicYearSchema
>
