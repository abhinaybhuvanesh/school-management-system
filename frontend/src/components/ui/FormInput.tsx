import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react'

interface FormInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  labelAction?: ReactNode
}

const FormInput = forwardRef<HTMLInputElement, FormInputProps>(
  ({ label, error, labelAction, id, className = '', ...props }, ref) => {
    const inputId = id ?? props.name

    return (
      <div>
        <div className="flex items-center justify-between">
          <label htmlFor={inputId} className="text-sm font-medium text-slate-800">
            {label}
          </label>
          {labelAction}
        </div>
        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : undefined}
          className={`mt-1.5 block w-full rounded-md border bg-white px-3 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
            error
              ? 'border-red-600 focus:ring-red-600/30'
              : 'border-slate-300 focus:border-teal-700 focus:ring-teal-700/30'
          } ${className}`}
          {...props}
        />
        {error && (
          <p id={`${inputId}-error`} className="mt-1 text-sm text-red-700">
            {error}
          </p>
        )}
      </div>
    )
  },
)

FormInput.displayName = 'FormInput'

export default FormInput