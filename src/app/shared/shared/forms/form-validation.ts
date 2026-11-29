import { AbstractControl, FormGroup, ValidationErrors, ValidatorFn } from '@angular/forms';

export const requiredText: ValidatorFn = (control: AbstractControl): ValidationErrors | null =>
    typeof control.value === 'string' && control.value.trim().length > 0 ? null : { required: true };

export function applyServerErrors(form: FormGroup, fieldErrors: Record<string, string>): string[] {
    const unmatched: string[] = [];

    for (const [field, message] of Object.entries(fieldErrors)) {
        const control = form.get(field);
        if (control) {
            control.setErrors({ ...(control.errors ?? {}), server: message });
            control.markAsTouched();
        } else {
            unmatched.push(`${field}: ${message}`);
        }
    }

    return unmatched;
}