import test from 'node:test';
import assert from 'node:assert/strict';
import { generateOtp, isStrongPassword, sanitizeInput, isOtpExpired } from '../utils/authUtils.js';

test('generateOtp returns a 6-digit code', () => {
  const otp = generateOtp();
  assert.equal(otp.length, 6);
  assert.match(otp, /^\d{6}$/);
});

test('isStrongPassword accepts secure passwords', () => {
  assert.equal(isStrongPassword('StrongPass1!'), true);
});

test('isStrongPassword rejects weak passwords', () => {
  assert.equal(isStrongPassword('password'), false);
  assert.equal(isStrongPassword('short1'), false);
});

test('sanitizeInput strips tags and trims whitespace', () => {
  assert.equal(sanitizeInput('  <script>alert(1)</script> user  '), 'user');
});

test('isOtpExpired detects expired OTPs', () => {
  assert.equal(isOtpExpired(new Date(Date.now() - 1000)), true);
  assert.equal(isOtpExpired(new Date(Date.now() + 1000)), false);
});
