import test from 'node:test';
import assert from 'node:assert/strict';
import { canAccessClient, pickClientProfile } from './access.utils';

const client = { assignedUserIds: [1, 2], assignedUserId: 1, createdById: 3 };
const can = (id: number, role: 'SMM' | 'ADMIN' | 'SUPER_ADMIN') =>
  canAccessClient({ id, role }, client);

test('client access: assigned SMMs, the creator and admins only', () => {
  assert.equal(can(1, 'SMM'), true);
  assert.equal(can(2, 'SMM'), true); // second assignee
  assert.equal(can(3, 'SMM'), true); // creator
  assert.equal(can(9, 'SMM'), false);
  assert.equal(can(9, 'ADMIN'), true);
  assert.equal(can(9, 'SUPER_ADMIN'), true);
});

test('profile updates keep null and drop ownership fields', () => {
  assert.deepEqual(
    pickClientProfile({ logo: null, name: 'A', id: 5, createdById: 9, assignedUserIds: [9], assignedUserId: 9 }),
    { logo: null, name: 'A' }
  );
});
