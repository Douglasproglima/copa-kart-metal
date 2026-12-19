import { environment } from './environment.production';

describe('production environment', () => {
  it('points to the Supabase project of the championship', () => {
    expect(environment.supabaseUrl).toMatch(/^https:\/\/xn[a-z]{18}\.supabase\.co$/);
  });

  it('holds a publishable key, never a secret one', () => {
    expect(environment.supabasePublishableKey).toMatch(/^sb_publishable_[A-Za-z0-9_-]{31}$/);
  });
});
