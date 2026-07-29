import {
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';
// Use parsePhoneNumberFromString from /max for stricter validation with full metadata
import parsePhoneNumberFromString from 'libphonenumber-js/max';
// AsYouType can be imported from the main library path for formatting purposes
import { AsYouType } from 'libphonenumber-js';

const DEFAULT_COUNTRY = 'VN';

@ValidatorConstraint({ async: false })
export class IsValidPhoneNumberConstraint
  implements ValidatorConstraintInterface
{
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  validate(phoneNumber: string, _args: ValidationArguments): boolean {
    if (!phoneNumber) {
      return false;
    }
    // This parsePhoneNumberFromString now uses the full metadata set
    const parsed = parsePhoneNumberFromString(phoneNumber, DEFAULT_COUNTRY);
    return !!parsed && parsed.isValid(); // .isValid() will be stricter
  }

  defaultMessage(args: ValidationArguments): string {
    return `Phone number (${args.value}) is not a valid ${DEFAULT_COUNTRY} phone number.`;
  }
}

export function IsValidPhoneNumber(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string): void {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsValidPhoneNumberConstraint,
    });
  };
}

export function formatPhoneNumberE164(
  phoneNumberValue: string,
): string | undefined {
  if (!phoneNumberValue) {
    return undefined;
  }
  // This parsePhoneNumberFromString also uses the full metadata set for the isValid check
  const parsed = parsePhoneNumberFromString(phoneNumberValue, DEFAULT_COUNTRY);
  if (parsed && parsed.isValid()) {
    return parsed.format('E.164');
  }
  // AsYouType for progressive formatting if needed, final check still relies on parsePhoneNumberFromString
  const asYouType = new AsYouType(DEFAULT_COUNTRY);
  asYouType.input(phoneNumberValue);
  const partialNumber = asYouType.getNumber();
  // We re-validate with the stricter parsePhoneNumberFromString if AsYouType found something
  if (partialNumber) {
    const reParsed = parsePhoneNumberFromString(
      partialNumber.nationalNumber,
      DEFAULT_COUNTRY,
    );
    if (reParsed && reParsed.isValid()) {
      return reParsed.format('E.164');
    }
  }
  return phoneNumberValue;
}
