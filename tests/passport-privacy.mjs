import assert from 'node:assert/strict'
import {buildSharedPassportPreviewUrl,decodeSharedPassportPayload} from '../src/utils/digitalPassportCatalog'
const input={holderSurname:'Test',holderGivenNames:'Test',nationality:'Portugal',passportNumber:'SECRET_NUMBER',dateOfBirth:'SECRET_BIRTH',placeOfBirth:'SECRET_PLACE',issueDate:'SECRET_ISSUE',expiryDate:'SECRET_END',issuingAuthority:'SECRET_AUTHORITY',visas:[{countryName:'Spain',controlNumber:'SECRET_CONTROL',remarks:'SECRET_NOTES',issuingPost:'SECRET_POST'}],stamps:[{countryName:'Portugal',purpose:'SECRET_PURPOSE'}],extra:'SECRET_EXTRA'}
const url=new URL(buildSharedPassportPreviewUrl(input))
assert.equal(url.search,'')
const token=new URLSearchParams(url.hash.slice(1)).get('sharedPassport')
assert.ok(token)
assert.ok(!Buffer.from(token,'base64url').toString().includes('SECRET_'))
const view=decodeSharedPassportPayload(token)
assert.equal(view.stamps[0].countryName,'Portugal')
assert.equal(view.visas[0].countryName,'Spain')
assert.equal(input.passportNumber,'SECRET_NUMBER')
console.log('PASS snapshot redaction, travel content, unchanged original')
