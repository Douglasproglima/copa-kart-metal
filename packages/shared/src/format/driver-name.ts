export type DriverNameParts =
  | { readonly nickname: string; readonly firstName: string | null }
  | { readonly nickname: null; readonly firstName: string };

export function driverName({ nickname, firstName }: DriverNameParts): string {
  if (nickname === null) {
    return firstName;
  }
  return firstName === null ? nickname : `${nickname} (${firstName})`;
}
