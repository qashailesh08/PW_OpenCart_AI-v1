# ReqRes Demo Work-Queue Test Plan

## Application Overview

The requested URL, https://reqres.in/, is a REST API testing service, not an e-commerce storefront. The homepage links to https://demo.reqres.in/, which is an Operations Task Register. Its observed fresh-state interface provides a corporate-email access request, access-code confirmation, a gated work queue, and a refresh control; the page describes record management but requires access before management controls appear. This plan covers five end-user operations in that actual demo: request access, confirm access, view/refresh records, create a record, and update/delete a record. Shopping catalog, cart, and checkout scenarios are out of scope because those UI features are not present. Start each scenario in a fresh browser context with a test-only identity and provisioned access code where required; never use real payment details or include credentials in test artifacts.

## Test Scenarios

### 1. ReqRes Operations Task Register

**Seed:** `tests\seed.spec.ts`

#### 1.1. Request register access with valid and invalid corporate email

**File:** `tests\reqres-demo\request-access.spec.ts`

**Steps:**
  1. Start in a fresh browser context and navigate to https://demo.reqres.in/. Verify access is inactive and the work queue is gated.
    - expect: The page shows the Request access form and Corporate email field.
    - expect: No work records or record-management controls are exposed before access is granted.
  2. Enter the approved test user's valid corporate email and select Request access.
    - expect: The application gives clear feedback that the request was received or explains the next access step.
    - expect: The request does not grant access without identity confirmation.
  3. Repeat with a malformed email and with the email field blank.
    - expect: Invalid or missing email is rejected with clear validation.
    - expect: The application does not show a success state or activate access for invalid input.

#### 1.2. Confirm access with valid, incorrect, and expired codes

**File:** `tests\reqres-demo\confirm-access.spec.ts`

**Steps:**
  1. Start fresh and submit an approved test user's access request. Obtain the valid test code from the authorized test fixture, not from production users.
    - expect: The identity-confirmation step is available after the access request.
    - expect: The work queue remains unavailable until confirmation succeeds.
  2. Enter the valid test access code and select Confirm access.
    - expect: Access status changes to active for the test user.
    - expect: The user's work queue becomes available and its refresh control is enabled.
  3. From a separate fresh state, submit an incorrect or expired code.
    - expect: The application rejects the code, keeps access inactive, and provides actionable feedback.
    - expect: No work queue records or management actions become available.

#### 1.3. View and refresh the authorized user's work queue

**File:** `tests\reqres-demo\view-refresh-queue.spec.ts`

**Steps:**
  1. Start fresh and complete access confirmation with the authorized test fixture. Open the Work queue.
    - expect: The queue loads records assigned to the current test user, or displays a clear empty state if none are assigned.
    - expect: Record fields and statuses are readable, and records belonging to another operator are not exposed.
  2. Select Refresh list.
    - expect: The queue refreshes without duplicating records or losing the current user's scope.
    - expect: The loading state, if shown, ends and the result or empty state is displayed.
  3. Exercise the queue with no assigned records and, when available, a simulated service failure.
    - expect: The empty state is distinguishable from a failed load.
    - expect: A failed refresh is communicated; stale results are not presented as a successful refresh, and retry remains possible.

#### 1.4. Create a valid work-queue record and reject invalid input

**File:** `tests\reqres-demo\create-record.spec.ts`

**Steps:**
  1. Start fresh, confirm access, and locate the create-record action revealed to an authorized operator. Use a unique test record title and valid values for all required fields.
    - expect: The create form is available only after access confirmation.
    - expect: The form exposes the required record fields and valid status/priority choices supported by the demo.
  2. Submit the valid record.
    - expect: A success confirmation is shown and the new record appears once in the current user's queue with the submitted values.
    - expect: Refreshing the queue preserves the created record.
  3. Attempt to submit with required fields missing and with invalid field values or boundary-length text.
    - expect: Invalid values are rejected with field-level or otherwise clear validation.
    - expect: No partial or duplicate record is created, and the form preserves recoverable valid input.

#### 1.5. Update and delete an owned work-queue record

**File:** `tests\reqres-demo\update-delete-record.spec.ts`

**Steps:**
  1. Start fresh, confirm access, and create or select a record owned by the test user. Change its editable description/title and status or priority, then save.
    - expect: The updated values appear in the queue and remain after refresh.
    - expect: The activity console records the update, and another operator's record cannot be edited.
  2. Delete the test-owned record and accept the confirmation prompt if one is shown.
    - expect: The record is removed from the queue after successful deletion.
    - expect: The activity console reflects the deletion, and refresh does not restore the deleted record.
  3. Repeat deletion but cancel the confirmation, and attempt an update with invalid or missing required values.
    - expect: Cancel leaves the record unchanged.
    - expect: Invalid updates are rejected without corrupting the record or reporting a false success.
