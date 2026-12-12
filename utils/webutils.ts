import { expect } from '@playwright/test';
import type { BrowserContext, FrameLocator, Locator, Page } from '@playwright/test';
import * as XLSX from 'xlsx';
import * as fs from 'fs';
import * as path from 'path';

/**
 * WebUtil - Playwright/TypeScript port of the Selenium WebUtil helper class.
 *
 * Design notes / how this differs from the Java version:
 * - No ThreadLocal driver pool: Playwright's `page` fixture is already
 *   test-isolated per worker, so this class just wraps a single `page`
 *   instance. Instantiate one per test (e.g. inside your BasePage constructor).
 * - No manual implicit/explicit waits for existence or clickability:
 *   Playwright's actionability checks (visible, enabled, stable, receives
 *   events) run automatically before click/fill/etc. The wait* methods below
 *   are kept as thin wrappers for parity with the Java API and for cases
 *   where you explicitly want to block until a state is reached.
 * - No separate JS-executor fallback path for click/sendKeys the way Selenium
 *   needed one: Playwright already retries and dispatches real trusted
 *   events. `jsClick` / `jsFill` are kept only for the rare case you need to
 *   bypass actionability checks entirely (e.g. hidden elements).
 * - Reporting: swap the `log()` implementation for `allure.step` /
 *   `test.step` calls if you want each action to show up as a step in your
 *   Allure report, matching your existing BasePage.ts pattern.
 */
export class WebUtil {
  private readonly page: Page;
  private readonly snapsDir = path.resolve(process.cwd(), 'snapShotes');

  constructor(page: Page) {
    this.page = page;
  }
  

  // ══════════════════════════════════════════════════════════════════════
  // Logging
  // ══════════════════════════════════════════════════════════════════════

  /**
   * Central logger. Replace the console.log body with allure.step /
   * test.step wiring to match your existing Allure setup, e.g.:
   *   await allure.step(`[${status}] ${message}`, async () => {});
   */
  log(status: string, message: string): void {
    console.log(`[${status}] ${message}`);
  }

  // ══════════════════════════════════════════════════════════════════════
  // Navigation
  // ══════════════════════════════════════════════════════════════════════

  async openUrl(
    url: string,
    waitUntil: 'load' | 'domcontentloaded' | 'networkidle' | 'commit' = 'load'
  ): Promise<void> {
    try {
      await this.page.goto(url, { waitUntil });
      this.log('INFO', `Opened URL: ${url}`);
    } catch (e) {
      this.log('FAIL', `Failed to open URL: ${url}`);
      throw e;
    }
  }

  getCurrentURL(): string {
    return this.page.url();
  }

  async getPageTitle(): Promise<string> {
    return this.page.title();
  }

  async getPageSource(): Promise<string> {
    return this.page.content();
  }

  // ══════════════════════════════════════════════════════════════════════
  // Window / Tab Management
  // (Playwright calls these "pages" within a BrowserContext, not "windows")
  // ══════════════════════════════════════════════════════════════════════

  async maximize() {
    // Playwright has no native maximize(); set a large viewport instead,
    // or launch the browser with --start-maximized and no fixed viewport.
    await this.page.setViewportSize({ width: 1920, height: 1080 });
  }

  async closeWindow() {
    await this.page.close();
  }

  async quit(context: BrowserContext): Promise<void> {
    await context.close();
    this.log('INFO', 'Browser closed');
  }

  /** Switches to (returns) the page in the context whose title matches expectedTitle. */
  async switchToWindowByTitle(context: BrowserContext, expectedTitle: string): Promise<Page> {
    for (const p of context.pages()) {
      if ((await p.title()) === expectedTitle) {
        this.log('INFO', `Switched to window: ${expectedTitle}`);
        return p;
      }
    }
    this.log('FAIL', `Window not found: ${expectedTitle}`);
    throw new Error(`Window not found: ${expectedTitle}`);
  }

  /** Waits for and returns the next page opened in this context (e.g. after a target=_blank click). */
  async waitForNewWindow(context: BrowserContext, trigger: () => Promise<unknown>): Promise<Page> {
    const [newPage] = await Promise.all([context.waitForEvent('page'), trigger()]);
    await newPage.waitForLoadState();
    return newPage;
  }

  // ══════════════════════════════════════════════════════════════════════
  // Frame Handling
  // ══════════════════════════════════════════════════════════════════════

  frameByName(nameOrId: string): FrameLocator {
    this.log('INFO', `Switched to frame: ${nameOrId}`);
    return this.page.frameLocator(`[name="${nameOrId}"], #${nameOrId}`);
  }

  frameLocator(selector: string): FrameLocator {
    this.log('INFO', `Using frame locator: ${selector}`);
    return this.page.frameLocator(selector);
  }

  // ══════════════════════════════════════════════════════════════════════
  // Alert / Dialog Handling
  // Playwright never shows native dialogs — you must register a handler
  // BEFORE the action that triggers the dialog fires.
  // ══════════════════════════════════════════════════════════════════════

  /**
   * Registers a one-time dialog handler, then runs `trigger` (the action
   * that causes the alert/confirm/prompt to appear).
   * @param accept true = accept (OK), false = dismiss (Cancel)
   */
  async handleAlert(
    accept: boolean,
    trigger: () => Promise<unknown>,
    promptText?: string
  ): Promise<string> {
    let message = '';
    const dialogPromise = this.page.waitForEvent('dialog').then(async (dialog) => {
      message = dialog.message();
      if (accept) {
        await dialog.accept(promptText);
        this.log('INFO', 'Alert accepted');
      } else {
        await dialog.dismiss();
        this.log('INFO', 'Alert dismissed');
      }
    });
    await Promise.all([dialogPromise, trigger()]);
    return message;
  }

  // ══════════════════════════════════════════════════════════════════════
  // Basic Element Interactions
  // ══════════════════════════════════════════════════════════════════════

  async click(locator: Locator, elementName: string): Promise<void> {
    try {
      await locator.click();
      this.log('INFO', `Clicked: ${elementName}`);
    } catch (e) {
      this.log('FAIL', `Click failed: ${elementName}`);
      throw e;
    }
  }

  async inputValue(locator: Locator, value: string, elementName: string): Promise<void> {
    try {
      await locator.fill(value);
      this.log('INFO', `Entered value in: ${elementName}`);
    } catch (e) {
      this.log('FAIL', `inputValue failed: ${elementName}`);
      throw e;
    }
  }

  async clear(locator: Locator, elementName: string): Promise<void> {
    try {
      await locator.fill('');
      this.log('INFO', `Cleared: ${elementName}`);
    } catch (e) {
      this.log('FAIL', `Clear failed: ${elementName}`);
      await this.addCapture(elementName);
      throw e;
    }
  }

  async getText(locator: Locator, elementName: string): Promise<string> {
    try {
      const text = await locator.innerText();
      this.log('INFO', `Got text from: ${elementName}`);
      return text;
    } catch (e) {
      this.log('FAIL', `getText failed: ${elementName}`);
      await this.getSnapshot(elementName);
      throw e;
    }
  }

  async getAttribute(locator: Locator, attribute: string, elementName: string): Promise<string | null> {
    try {
      return await locator.getAttribute(attribute);
    } catch (e) {
      this.log('FAIL', `getAttribute(${attribute}) failed: ${elementName}`);
      throw e;
    }
  }

  async isDisplayed(locator: Locator): Promise<boolean> {
    return locator.isVisible();
  }

  async isEnabled(locator: Locator): Promise<boolean> {
    return locator.isEnabled();
  }

  async isSelected(locator: Locator): Promise<boolean> {
    return locator.isChecked();
  }

  // ══════════════════════════════════════════════════════════════════════
  // JavaScript Execution
  // ══════════════════════════════════════════════════════════════════════

  async executeScript<Result>(script: () => Result | Promise<Result>): Promise<Result>;
  async executeScript<Arg, Result>(
    script: (arg: Arg) => Result | Promise<Result>,
    arg: Arg
  ): Promise<Result>;
  async executeScript(
    script: (() => unknown | Promise<unknown>) | ((arg: unknown) => unknown | Promise<unknown>),
    arg?: unknown
  ): Promise<unknown> {
    if (arguments.length === 1) {
      return this.page.evaluate(script as () => unknown);
    }
    return this.page.evaluate(script as (arg: unknown) => unknown, arg);
  }

  async jsClick(locator: Locator, elementName: string): Promise<void> {
    try {
      await locator.evaluate<void, void, HTMLElement>((el) => el.click());
      this.log('INFO', `JS click on: ${elementName}`);
    } catch (e) {
      this.log('FAIL', `JS click failed: ${elementName}`);
      throw e;
    }
  }

  async jsFill(locator: Locator, value: string, elementName: string): Promise<void> {
    try {
      await locator.evaluate<void, string, HTMLElement>((el, v) => {
        if (
          el instanceof HTMLInputElement ||
          el instanceof HTMLTextAreaElement ||
          el instanceof HTMLSelectElement
        ) {
          el.value = v;
          el.dispatchEvent(new Event('input', { bubbles: true }));
          el.dispatchEvent(new Event('change', { bubbles: true }));
          return;
        }
        throw new Error('JavaScript fill requires an input, textarea, or select element');
      }, value);
      this.log('INFO', `JS sendKeys on: ${elementName}`);
    } catch (e) {
      this.log('FAIL', `JS sendKeys failed: ${elementName}`);
      throw e;
    }
  }

  async check(locator: Locator, elementName: string): Promise<void> {
    try {
      await locator.check();
      this.log('INFO', `Checked: ${elementName}`);
    } catch (e) {
      this.log('FAIL', `Check failed: ${elementName}`);
      throw e;
    }
  }

  async jsClear(locator: Locator, elementName: string): Promise<void> {
    await this.jsFill(locator, '', elementName);
    this.log('INFO', `JS clear on: ${elementName}`);
  }

  async jsGetText(locator: Locator, elementName: string): Promise<string> {
    try {
      const text = await locator.evaluate<string, void, HTMLElement>((el) => el.innerText);
      this.log('INFO', `JS getText on: ${elementName}`);
      return text;
    } catch (e) {
      this.log('FAIL', `JS getText failed: ${elementName}`);
      throw e;
    }
  }

  async jsScrollToElement(locator: Locator, elementName: string): Promise<void> {
    try {
      await locator.evaluate((el) => el.scrollIntoView({ block: 'center' }));
      this.log('INFO', `JS scrolled to: ${elementName}`);
    } catch (e) {
      this.log('FAIL', `JS scroll failed: ${elementName}`);
      throw e;
    }
  }

  async scrollDown(pixels: number): Promise<void> {
    await this.page.mouse.wheel(0, pixels);
    this.log('INFO', `Scrolled down ${pixels}px`);
  }

  async scrollUp(pixels: number): Promise<void> {
    await this.page.mouse.wheel(0, -pixels);
    this.log('INFO', `Scrolled up ${pixels}px`);
  }

  // ══════════════════════════════════════════════════════════════════════
  // Mouse / Pointer Actions
  // ══════════════════════════════════════════════════════════════════════

  async doubleClick(locator: Locator, elementName: string): Promise<void> {
    try {
      await locator.dblclick();
      this.log('INFO', `Double-clicked: ${elementName}`);
    } catch (e) {
      this.log('FAIL', `Double-click failed: ${elementName}`);
      throw e;
    }
  }

  async rightClick(locator: Locator, elementName: string): Promise<void> {
    try {
      await locator.click({ button: 'right' });
      this.log('INFO', `Right-clicked: ${elementName}`);
    } catch (e) {
      this.log('FAIL', `Right-click failed: ${elementName}`);
      throw e;
    }
  }

  async moveToElement(locator: Locator, elementName: string): Promise<void> {
    try {
      await locator.hover();
      this.log('INFO', `Moved to: ${elementName}`);
    } catch (e) {
      this.log('FAIL', `moveToElement failed: ${elementName}`);
      throw e;
    }
  }

  async dragAndDrop(
    source: Locator,
    sourceName: string,
    target: Locator,
    targetName: string
  ): Promise<void> {
    try {
      await source.dragTo(target);
      this.log('INFO', `Dragged [${sourceName}] to [${targetName}]`);
    } catch (e) {
      this.log('FAIL', 'dragAndDrop failed');
      throw e;
    }
  }

  async clickAndHold(locator: Locator, elementName: string): Promise<void> {
    try {
      const box = await locator.boundingBox();
      if (!box) throw new Error(`No bounding box for ${elementName}`);
      await this.page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await this.page.mouse.down();
      this.log('INFO', `Click-and-hold on: ${elementName}`);
    } catch (e) {
      this.log('FAIL', `clickAndHold failed: ${elementName}`);
      throw e;
    }
  }

  async release(elementName: string): Promise<void> {
    try {
      await this.page.mouse.up();
      this.log('INFO', `Released: ${elementName}`);
    } catch (e) {
      this.log('FAIL', `release failed: ${elementName}`);
      throw e;
    }
  }

  async scrollToElement(locator: Locator, elementName: string): Promise<void> {
    try {
      await locator.scrollIntoViewIfNeeded();
      this.log('INFO', `Scrolled to: ${elementName}`);
    } catch (e) {
      this.log('FAIL', `scrollToElement failed: ${elementName}`);
      throw e;
    }
  }

  // ══════════════════════════════════════════════════════════════════════
  // Dropdown (<select>) Methods
  // ══════════════════════════════════════════════════════════════════════

  async selectByValue(locator: Locator, value: string, elementName: string): Promise<void> {
    try {
      await locator.selectOption({ value });
      this.log('INFO', `Selected by value [${value}] in: ${elementName}`);
    } catch (e) {
      this.log('FAIL', `selectByValue failed: ${elementName}`);
      throw e;
    }
  }

  async selectByVisibleText(locator: Locator, text: string, elementName: string): Promise<void> {
    try {
      await locator.selectOption({ label: text });
      this.log('INFO', `Selected by text [${text}] in: ${elementName}`);
    } catch (e) {
      this.log('FAIL', `selectByVisibleText failed: ${elementName}`);
      throw e;
    }
  }

  async selectByIndex(locator: Locator, index: number, elementName: string): Promise<void> {
    try {
      await locator.selectOption({ index });
      this.log('INFO', `Selected by index [${index}] in: ${elementName}`);
    } catch (e) {
      this.log('FAIL', `selectByIndex failed: ${elementName}`);
      throw e;
    }
  }

  async deselectAll(locator: Locator, elementName: string): Promise<void> {
    await locator.selectOption([]);
    this.log('INFO', `Deselected all in: ${elementName}`);
  }

  async getFirstSelectedOption(locator: Locator): Promise<string> {
    return locator.evaluate<string, void, HTMLSelectElement>((el) =>
      el.selectedOptions.item(0)?.text ?? ''
    );
  }

  async getAllSelectedOptions(locator: Locator): Promise<string[]> {
    return locator.evaluate<string[], void, HTMLSelectElement>((el) =>
      Array.from(el.selectedOptions).map((o) => o.text)
    );
  }

  async getOptions(locator: Locator): Promise<string[]> {
    return locator.evaluate<string[], void, HTMLSelectElement>((el) =>
      Array.from(el.options).map((o) => o.text)
    );
  }

  /** Selects a dropdown option whose visible text contains the given partial string. */
  async selectByPartialText(locator: Locator, partialText: string, elementName: string): Promise<void> {
    const options = await this.getOptions(locator);
    const index = options.findIndex((opt) => opt.includes(partialText));
    if (index >= 0) {
      await this.selectByIndex(locator, index, elementName);
      this.log('INFO', `Selected partial match [${partialText}] in: ${elementName}`);
      return;
    }
    this.log('FAIL', `No option containing [${partialText}] found in: ${elementName}`);
    throw new Error(`No option containing [${partialText}] found in: ${elementName}`);
  }

  // ══════════════════════════════════════════════════════════════════════
  // Explicit Waits
  // NOTE: Playwright auto-waits on actions (click/fill/etc.) already check
  // visibility, enabled state, and stability. These wrappers are for the
  // rarer case where you need to block explicitly before doing something
  // that doesn't auto-wait (e.g. a plain evaluate() or a manual assertion).
  // ══════════════════════════════════════════════════════════════════════

  async waitForVisibility(locator: Locator, elementName: string, timeout = 30000): Promise<void> {
    try {
      await locator.waitFor({ state: 'visible', timeout });
      this.log('INFO', `Element visible: ${elementName}`);
    } catch (e) {
      this.log('FAIL', `Timeout waiting for visibility: ${elementName}`);
      throw e;
    }
  }

  async waitForClickability(locator: Locator, elementName: string, timeout = 30000): Promise<void> {
    // Playwright has no separate "clickable" wait — visible + enabled covers it,
    // and click() itself will wait/retry for the rest of actionability.
    try {
      await locator.waitFor({ state: 'visible', timeout });
      await expect(locator).toBeEnabled({ timeout });
      this.log('INFO', `Element clickable: ${elementName}`);
    } catch (e) {
      this.log('FAIL', `Timeout waiting for clickability: ${elementName}`);
      throw e;
    }
  }

  async waitForTextPresent(
    locator: Locator,
    text: string,
    elementName: string,
    timeout = 30000
  ): Promise<void> {
    try {
      await expect(locator).toContainText(text, { timeout });
      this.log('INFO', `Text present in: ${elementName}`);
    } catch (e) {
      this.log('FAIL', `Timeout waiting for text in: ${elementName}`);
      throw e;
    }
  }

  async waitForSelected(locator: Locator, elementName: string, timeout = 30000): Promise<void> {
    try {
      await expect(locator).toBeChecked({ timeout });
      this.log('INFO', `Element selected: ${elementName}`);
    } catch (e) {
      this.log('FAIL', `Timeout waiting for selection: ${elementName}`);
      throw e;
    }
  }

  /** Hard sleep — prefer explicit/auto waits; use this only as a last resort. */
  async staticWait(millis: number): Promise<void> {
    await this.page.waitForTimeout(millis);
  }

  // ══════════════════════════════════════════════════════════════════════
  // Checkbox Helpers
  // ══════════════════════════════════════════════════════════════════════

  async checkAllCheckBoxes(checkboxes: Locator, elementName: string): Promise<void> {
    try {
      const count = await checkboxes.count();
      for (let i = 0; i < count; i++) {
        const cb = checkboxes.nth(i);
        if (!(await cb.isChecked())) await cb.check();
      }
      this.log('INFO', `All checkboxes checked: ${elementName}`);
    } catch (e) {
      this.log('FAIL', `checkAllCheckBoxes failed: ${elementName}`);
      throw e;
    }
  }

  async uncheckAllCheckBoxes(checkboxes: Locator, elementName: string): Promise<void> {
    try {
      const count = await checkboxes.count();
      for (let i = 0; i < count; i++) {
        const cb = checkboxes.nth(i);
        if (await cb.isChecked()) await cb.uncheck();
      }
      this.log('INFO', `All checkboxes unchecked: ${elementName}`);
    } catch (e) {
      this.log('FAIL', `uncheckAllCheckBoxes failed: ${elementName}`);
      throw e;
    }
  }

  // ══════════════════════════════════════════════════════════════════════
  // Verification / Assertion Helpers
  // These wrap Playwright's `expect` so failures show a familiar
  // actual/expected log line (and a screenshot) before/instead of the raw
  // assertion error. Prefer using `expect(locator).toHaveText(...)` etc.
  // directly in tests where possible — these exist for parity with the
  // Java API's soft-verify style.
  // ══════════════════════════════════════════════════════════════════════

  async verifyText(actual: string, expected: string, elementName: string): Promise<void> {
    if (actual === expected) {
      this.logPass(actual, expected, elementName);
    } else {
      await this.logFail(actual, expected, elementName);
      throw new Error(`Verification failed for ${elementName}: actual=[${actual}] expected=[${expected}]`);
    }
  }

  async verifyInnerText(locator: Locator, expected: string, elementName: string): Promise<void> {
    await this.verifyText(await this.getText(locator, elementName), expected, elementName);
  }

  async verifyTitle(expectedTitle: string, elementName: string): Promise<void> {
    await this.verifyText(await this.getPageTitle(), expectedTitle, elementName);
  }

  async verifyAttribute(
    locator: Locator,
    attribute: string,
    expected: string,
    elementName: string
  ): Promise<void> {
    await this.verifyText((await locator.getAttribute(attribute)) ?? '', expected, elementName);
  }

  async verifyIsDisplayed(locator: Locator, expected: boolean, elementName: string): Promise<void> {
    const actual = await this.isDisplayed(locator);
    if (actual === expected) this.logPass(actual, expected, elementName);
    else {
      await this.logFail(actual, expected, elementName);
      throw new Error(`Verification failed for ${elementName}: actual=[${actual}] expected=[${expected}]`);
    }
  }

  async verifyIsEnabled(locator: Locator, expected: boolean, elementName: string): Promise<void> {
    const actual = await this.isEnabled(locator);
    if (actual === expected) this.logPass(actual, expected, elementName);
    else {
      await this.logFail(actual, expected, elementName);
      throw new Error(`Verification failed for ${elementName}: actual=[${actual}] expected=[${expected}]`);
    }
  }

  async verifyIsSelected(locator: Locator, expected: boolean, elementName: string): Promise<void> {
    const actual = await this.isSelected(locator);
    if (actual === expected) this.logPass(actual, expected, elementName);
    else {
      await this.logFail(actual, expected, elementName);
      throw new Error(`Verification failed for ${elementName}: actual=[${actual}] expected=[${expected}]`);
    }
  }

  async verifyPasswordMasked(locator: Locator): Promise<void> {
    const type = await locator.getAttribute('type');
    if (type === 'password') this.log('PASS', 'Password field is masked');
    else {
      await this.logFail(type, 'password', 'Password field');
      throw new Error(`Password field is not masked: actual type=[${type ?? 'missing'}]`);
    }
  }

  async verifyFirstSelectedOption(
    locator: Locator,
    expected: string,
    elementName: string
  ): Promise<void> {
    await this.verifyText(await this.getFirstSelectedOption(locator), expected, elementName);
  }

  // ── Logging helpers ─────────────────────────────────────────────────

  logPass(actual: unknown, expected: unknown, elementName: string): void {
    this.log('PASS', `PASS | ${elementName} | actual=[${actual}] expected=[${expected}]`);
  }

  async logFail(actual: unknown, expected: unknown, elementName: string): Promise<void> {
    this.log('FAIL', `FAIL | ${elementName} | actual=[${actual}] expected=[${expected}]`);
    await this.addCapture(elementName);
  }

  // ══════════════════════════════════════════════════════════════════════
  // Element Info
  // ══════════════════════════════════════════════════════════════════════

  async listSize(locator: Locator, elementName: string): Promise<number> {
    const size = await locator.count();
    this.log('INFO', `Size of [${elementName}]: ${size}`);
    return size;
  }

  async printTableData(rows: Locator): Promise<void> {
    const count = await rows.count();
    for (let i = 0; i < count; i++) {
      console.log(await rows.nth(i).innerText());
    }
  }

  async logElementLocation(locator: Locator, elementName: string): Promise<void> {
    const box = await locator.boundingBox();
    this.log('INFO', `${elementName} location — x:${box?.x ?? 'n/a'}, y:${box?.y ?? 'n/a'}`);
  }

  async logElementSize(locator: Locator, elementName: string): Promise<void> {
    const box = await locator.boundingBox();
    this.log('INFO', `${elementName} size — height:${box?.height ?? 'n/a'}, width:${box?.width ?? 'n/a'}`);
  }

  async verifyTagName(locator: Locator, expectedTag: string, elementName: string): Promise<void> {
    const actual = await locator.evaluate<string, HTMLElement>((el) => el.tagName.toLowerCase());
    if (actual === expectedTag.toLowerCase()) {
      this.log('PASS', `${elementName} tag matched: ${expectedTag}`);
    } else {
      this.log('FAIL', `${elementName} tag mismatch — actual:${actual} expected:${expectedTag}`);
      await this.getSnapshot(elementName);
      throw new Error(
        `Tag verification failed for ${elementName}: actual=[${actual}] expected=[${expectedTag.toLowerCase()}]`
      );
    }
  }

  // ══════════════════════════════════════════════════════════════════════
  // Screenshots
  // ══════════════════════════════════════════════════════════════════════

  __init(): void {}

  /**
   * Takes a screenshot, saves it under snapShotes/, and returns the path.
   * If you're using allure-playwright, prefer attaching via
   * `allure.attachment()` inside your BasePage step wrapper instead of (or
   * in addition to) writing to disk.
   */
  async getSnapshot(label: string): Promise<string> {
    await fs.promises.mkdir(this.snapsDir, { recursive: true });
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const safeLabel = label.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120) || 'screenshot';
    const dest = path.join(this.snapsDir, `${safeLabel}_${timestamp}.png`);

    try {
      await this.page.screenshot({ path: dest });
      this.log('INFO', `Screenshot saved: ${path.basename(dest)}`);
    } catch (e) {
      this.log('FAIL', `Screenshot failed for: ${label}`);
      throw e;
    }
    return dest;
  }

  /** Takes a screenshot for a failed step/assertion. Wire this to allure.attachment() as needed. */
  async addCapture(label: string): Promise<string> {
    return this.getSnapshot(label);
  }

  // ══════════════════════════════════════════════════════════════════════
  // Excel / Data-driven Test Support (SheetJS instead of Apache POI)
  // ══════════════════════════════════════════════════════════════════════

  /**
   * Reads a sheet and returns each row as an object keyed by the header row
   * — the shape you'd feed into a data-driven `test.each` / for-loop, which
   * fits your existing JSON-based testData pattern in the DemoWebShop suite.
   */
  static readExcelData(filePath: string, sheetName: string): Record<string, unknown>[] {
    const workbook = XLSX.readFile(filePath);
    const sheet = workbook.Sheets[sheetName];
    if (!sheet) {
      throw new Error(`Sheet not found: ${sheetName} in workbook: ${filePath}`);
    }
    return XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet);
  }

  /** Legacy-style default reader kept for parity with the Java overload. */
  static getExcelData(): Record<string, unknown>[] {
    return WebUtil.readExcelData('ExcelData/Login.xlsx', 'Login');
  }
}