import type { BrowserContext, Locator, Page } from '@playwright/test';
import { BasePage } from '../../pages/com.base/BasePage';

export class DataEntryFormPage extends BasePage {
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly phoneInput: Locator;
  readonly addressInput: Locator;
  readonly maleRadio: Locator;
  readonly femaleRadio: Locator;
  readonly mondayCheckbox: Locator;
  readonly fridayCheckbox: Locator;
  readonly countrySelect: Locator;
  readonly colorsSelect: Locator;
  readonly animalSelect: Locator;
  readonly datePicker1: Locator;
  readonly datePicker2: Locator;
  readonly datePicker2MonthSelect: Locator;
  readonly datePicker2YearSelect: Locator;
  readonly startDateInput: Locator;
  readonly endDateInput: Locator;
  readonly dateRangeSubmitButton: Locator;
  readonly dateRangeResult: Locator;

  constructor(page: Page, context: BrowserContext) {
    super(page, context);
    this.nameInput = page.locator('#name');
    this.emailInput = page.locator('#email');
    this.phoneInput = page.locator('#phone');
    this.addressInput = page.locator('#textarea');
    this.maleRadio = page.locator('#male');
    this.femaleRadio = page.locator('#female');
    this.mondayCheckbox = page.locator('#monday');
    this.fridayCheckbox = page.locator('#friday');
    this.countrySelect = page.locator('#country');
    this.colorsSelect = page.locator('#colors');
    this.animalSelect = page.locator('#animals');
    this.datePicker1 = page.locator('#datepicker');
    this.datePicker2 = page.locator('#txtDate');
    this.datePicker2MonthSelect = page.locator('#ui-datepicker-div').getByRole('combobox', { name: 'Select month' });
    this.datePicker2YearSelect = page.locator('#ui-datepicker-div').getByRole('combobox', { name: 'Select year' });
    this.startDateInput = page.locator('#start-date');
    this.endDateInput = page.locator('#end-date');
    this.dateRangeSubmitButton = page.locator('.submit-btn');
    this.dateRangeResult = page.getByText('You selected a range of 17 days.', { exact: true });
  }

  async fillName(name: string): Promise<void> {
    await this.webutil.inputValue(this.nameInput, name, 'Name');
  }

  async fillEmail(email: string): Promise<void> {
    await this.webutil.inputValue(this.emailInput, email, 'Email');
  }

  async fillPhone(phone: string): Promise<void> {
    await this.webutil.inputValue(this.phoneInput, phone, 'Phone');
  }

  async fillAddress(address: string): Promise<void> {
    await this.webutil.inputValue(this.addressInput, address, 'Address');
  }

  async selectGender(gender: 'male' | 'female'): Promise<void> {
    const genderRadio = gender === 'male' ? this.maleRadio : this.femaleRadio;
    await this.webutil.check(genderRadio, `${gender} gender`);
  }

  async selectDays(days: string[]): Promise<void> {
    for (const day of days) {
      await this.webutil.check(this.getDayCheckbox(day), `${day} day`);
    }
  }

  async selectCountry(country: string): Promise<void> {
    await this.webutil.selectByValue(this.countrySelect, country, 'Country');
  }

  async selectColors(colors: string[]): Promise<void> {
    await this.colorsSelect.selectOption(colors);
  }

  async selectAnimal(animal: string): Promise<void> {
    await this.webutil.selectByValue(this.animalSelect, animal, 'Sorted list');
  }

  async fillDatePicker1(date: string): Promise<void> {
    await this.webutil.inputValue(this.datePicker1, date, 'Date Picker 1');
  }

  async selectDatePicker2(day: string): Promise<void> {
    await this.webutil.click(this.datePicker2, 'Date Picker 2');
    await this.webutil.selectByVisibleText(this.datePicker2MonthSelect, 'Dec', 'Date Picker 2 month');
    await this.webutil.selectByVisibleText(this.datePicker2YearSelect, '2026', 'Date Picker 2 year');
    await this.webutil.click(
      this.page.locator('#ui-datepicker-div').getByRole('link', { name: day, exact: true }),
      `Date Picker 2 day ${day}`
    );
  }

  async fillDateRange(startDate: string, endDate: string): Promise<void> {
    await this.webutil.inputValue(this.startDateInput, startDate, 'Date range start');
    await this.webutil.inputValue(this.endDateInput, endDate, 'Date range end');
  }

  async submitDateRange(): Promise<void> {
    await this.webutil.click(this.dateRangeSubmitButton, 'Date range submit');
  }

  private getDayCheckbox(day: string): Locator {
    return this.page.locator(`#${day}`);
  }
}
