# New Tab Parent and Child Window Test Plan

## Application Overview

Validate the New Tab control on https://testautomationpractice.blogspot.com/, including that it opens the expected SDET-QA Blog child page and allows a tester to work with both the parent and child tabs independently. The observed child destination is https://www.pavantestingtools.com/ and its page title and main heading are SDET-QA Blog.

## Test Scenarios

### 1. New Tab and Parent-Child Window Handling

**Seed:** `tests/seed.spec.ts`

#### 1.1. Open the child tab and verify the parent remains available

**File:** `tests/web/new-tab-parent-child-windows.spec.ts`

**Steps:**
  1. Start with a fresh browser context with no existing pages, then navigate to https://testautomationpractice.blogspot.com/.
    - expect: The practice page loads with title Automation Testing Practice.
  2. Keep a reference to the current page as the parent, register a listener for a newly opened page in the same browser context, and click the button named New Tab.
    - expect: Exactly one child page opens in response to the click.
    - expect: The parent page remains open at https://testautomationpractice.blogspot.com/.
  3. Wait for the child page to finish loading and inspect its title, URL, and main heading.
    - expect: The child URL is https://www.pavantestingtools.com/.
    - expect: The child title and main heading are SDET-QA Blog.
  4. Return focus to the parent page and locate the New Tab button without clicking it again.
    - expect: The parent remains usable and still exposes one New Tab button.
    - expect: The child remains open in the same browser context.

#### 1.2. Use the parent and child tabs independently

**File:** `tests/web/new-tab-parent-child-windows.spec.ts`

**Steps:**
  1. Start in a fresh browser context, navigate to the practice page, and open the child page using the New Tab button while capturing the returned child page reference.
    - expect: Both parent and child page references are available.
  2. On the child page, verify the SDET-QA Blog heading and inspect its navigation links without navigating away.
    - expect: The child displays its own blog content and navigation.
    - expect: The parent URL remains https://testautomationpractice.blogspot.com/.
  3. Switch back to the parent page and verify its title and New Tab button.
    - expect: The parent title remains Automation Testing Practice.
    - expect: The parent button remains available, and switching pages has not closed or navigated the child.
  4. Switch to the child page again and verify its URL and title.
    - expect: The child remains at https://www.pavantestingtools.com/ with title SDET-QA Blog.
    - expect: Page focus changes do not replace or corrupt either page.

#### 1.3. Close the child tab without affecting the parent

**File:** `tests/web/new-tab-parent-child-windows.spec.ts`

**Steps:**
  1. Start in a fresh browser context, load the practice page, and open its child page using New Tab.
    - expect: The parent and one child page are open.
  2. Close only the child page using the captured child page reference.
    - expect: The child page is closed and removed from the open pages in the context.
  3. Return to the parent page and verify its title, URL, and New Tab button.
    - expect: The parent remains open at https://testautomationpractice.blogspot.com/ with title Automation Testing Practice.
    - expect: The New Tab button remains available and the parent can still be interacted with.
