import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeVerifiedFocusgramIdentity } from './focusgramAuthPolicy';

test('normalizes an identity returned by the authenticated /auth/me response', () => {
  const result = normalizeVerifiedFocusgramIdentity({
    user: {
      id: 'user-123',
      username: 'learner',
      email: 'learner@example.com',
      name: 'Learner',
      role: 'student',
      account_type: 'personal',
    },
  });
  assert.equal(result?.id, 'user-123');
  assert.equal(result?.email, 'learner@example.com');
  assert.equal(result?.name, 'Learner');
  assert.equal(result?.role, 'student');
});

test('rejects missing, malformed and profile-only payloads', () => {
  assert.equal(normalizeVerifiedFocusgramIdentity(null), null);
  assert.equal(normalizeVerifiedFocusgramIdentity({}), null);
  assert.equal(normalizeVerifiedFocusgramIdentity({ user: { email: 'x@example.com' } }), null);
  assert.equal(normalizeVerifiedFocusgramIdentity({ user: { id: 'x', email: 'not-an-email' } }), null);
});

test('does not invent a privileged role or identity', () => {
  const result = normalizeVerifiedFocusgramIdentity({ user: { id: 'u1', email: 'u@example.com' } });
  assert.equal(result?.id, 'u1');
  assert.equal(result?.role, 'unassigned');
  assert.notEqual(result?.role, 'admin');
});
