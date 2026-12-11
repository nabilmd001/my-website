import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
const rulesText = fs.readFileSync(rulesPath, 'utf8');

test('firestore.rules begins with rules_version 2 and default-deny safety net', () => {
  assert.match(rulesText, /^rules_version = '2';/);
  assert.match(rulesText, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;\s*\}/);
});

test('Dirty Dozen #1 & #2: Admin roles and user profiles block self-escalation', () => {
  assert.match(rulesText, /match \/admins\/\{userId\}[\s\S]*allow create:[\s\S]*isSuperAdmin\(\)/);
  assert.match(rulesText, /match \/users\/\{userId\}[\s\S]*affectedKeys\(\)\.hasOnly\(\['displayName', 'phone', 'companyName', 'defaultDistrict', 'defaultAddress', 'updatedAt'\]\)/);
});

test('Dirty Dozen #3 & #4: Users and orders enforce strict PII isolation and scoped list queries', () => {
  assert.match(rulesText, /match \/users\/\{userId\}[\s\S]*allow get:[\s\S]*isOwner\(userId\)/);
  assert.match(rulesText, /match \/orders\/\{orderId\}[\s\S]*allow list:[\s\S]*resource\.data\.customerId == request\.auth\.uid/);
  assert.doesNotMatch(rulesText, /allow list:\s*if\s+isSignedIn\(\)\s*;/);
});

test('Dirty Dozen #5 & #6: bKash/Nagad payments cannot self-verify on creation or customer update', () => {
  assert.match(rulesText, /incoming\(\)\.paymentMethod in \['bkash', 'nagad'\] && incoming\(\)\.paymentStatus == 'pending_verification'/);
  assert.match(rulesText, /match \/payments\/\{paymentId\}[\s\S]*allow update:[\s\S]*hasAdminRole\(\['super_admin', 'admin', 'order_manager'\]\)/);
});

test('Dirty Dozen #7 & #8: Customers cannot tamper with product prices or inflate stock', () => {
  assert.match(rulesText, /affectedKeys\(\)\.hasOnly\(\['stock', 'updatedAt'\]\)/);
  assert.match(rulesText, /incoming\(\)\.stock >= 0\s*&&\s*incoming\(\)\.stock < existing\(\)\.stock/);
});

test('Dirty Dozen #9 & #10: Path ID poisoning guard and verified email check on bootstrapped admin', () => {
  assert.match(rulesText, /function isValidId\(id\)[\s\S]*id\.size\(\) <= 128 && id\.matches\('\^\[a-zA-Z0-9_\\\\-\]\+\$'\)/);
  assert.match(rulesText, /function isBootstrappedSuperAdmin\(\)[\s\S]*isVerifiedUser\(\) && request\.auth\.token\.email == 'hossinnabil607@gmail\.com'/);
});

test('Dirty Dozen #11 & #12: Order status locking and immutable audit logs', () => {
  assert.match(rulesText, /existing\(\)\.orderStatus == 'pending'\s*&&\s*incoming\(\)\.orderStatus == 'cancelled'/);
  assert.match(rulesText, /match \/adminActivityLogs\/\{logId\}[\s\S]*allow update, delete: if false;/);
});

test('Admin reset deletes enforce path ID validation and role checks', () => {
  assert.match(rulesText, /match \/payments\/\{paymentId\}[\s\S]*allow delete: if isValidId\(paymentId\) && hasAdminRole\(\['super_admin', 'admin'\]\);/);
  assert.match(rulesText, /match \/inventory\/\{logId\}[\s\S]*allow delete: if isValidId\(logId\) && hasAdminRole\(\['super_admin', 'admin', 'product_manager'\]\);/);
  assert.match(rulesText, /match \/orders\/\{orderId\}[\s\S]*allow delete: if isValidId\(orderId\) && hasAdminRole\(\['super_admin', 'admin'\]\);/);
  assert.match(rulesText, /match \/users\/\{userId\}[\s\S]*allow delete: if isValidId\(userId\) && hasAdminRole\(\['super_admin', 'admin'\]\);/);
});

test('Order staff status & payment verification updates allow scoped field updates and tracking healing', () => {
  assert.match(
    rulesText,
    /match \/orders\/\{orderId\}[\s\S]*allow update:[\s\S]*hasAdminRole\(\['super_admin', 'admin', 'order_manager'\]\)[\s\S]*affectedKeys\(\)\.hasOnly\(\['orderStatus', 'paymentStatus', 'updatedAt'\]\)/,
  );
  assert.match(
    rulesText,
    /match \/orderTracking\/\{orderNumber\}[\s\S]*allow list: if hasAdminRole\(\['super_admin', 'admin'\]\);[\s\S]*allow create:[\s\S]*hasAdminRole\(\['super_admin', 'admin', 'order_manager'\]\)[\s\S]*allow update:[\s\S]*affectedKeys\(\)\.hasOnly\(\['orderStatus', 'paymentStatus', 'updatedAt'\]\)/,
  );
  assert.match(
    rulesText,
    /match \/payments\/\{paymentId\}[\s\S]*allow update:[\s\S]*affectedKeys\(\)\.hasOnly\(\['status', 'verifiedBy', 'verificationNote', 'updatedAt'\]\)/,
  );
});



