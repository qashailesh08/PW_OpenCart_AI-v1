import { expect, test } from '@playwright/test';
import { DataEntryFormPage } from '../../../pages/com.web.practice/DataEntryFormPage';
import { DataProvider } from '../../../utils/DataReader';
import { SchemaValidator } from '../../../utils/schemaValidator';

const formDataSchema = {
  type: 'object',
  required: [
    'url', 'name', 'email', 'phone', 'address', 'gender', 'days', 'country',
    'colors', 'animal', 'datePicker1', 'datePicker2Day', 'datePicker2Value',
    'startDate', 'endDate', 'dateRangeResult'
  ],
  properties: {
    url: { type: 'string' },
    name: { type: 'string' },
    email: { type: 'string' },
    phone: { type: 'string' },
    address: { type: 'string' },
    gender: { type: 'string', enum: ['male', 'female'] },
    days: { type: 'array', items: { type: 'string' } },
    country: { type: 'string' },
    colors: { type: 'array', items: { type: 'string' } },
    animal: { type: 'string' },
    datePicker1: { type: 'string' },
    datePicker2Day: { type: 'string' },
    datePicker2Value: { type: 'string' },
    startDate: { type: 'string' },
    endDate: { type: 'string' },
    dateRangeResult: { type: 'string' }
  }
};

test.describe('Automation Practice data entry form @functional', () => {
  test('fills and verifies the complete data entry form @functional', async ({ page, context }) => {
    const formData = DataProvider.readJson('testdata/form-data.json');
    expect(SchemaValidator.validateSchema(formDataSchema, formData)).toBe(true);

    const formPage = new DataEntryFormPage(page, context);

    // Navigate to the Automation Practice form
    await formPage.navigateTo(formData.url);

    // Fill the name field
    await formPage.fillName(formData.name);

    // Fill the email field
    await formPage.fillEmail(formData.email);

    // Fill the phone field
    await formPage.fillPhone(formData.phone);

    // Fill the address field
    await formPage.fillAddress(formData.address);

    // Select the gender option
    await formPage.selectGender(formData.gender);

    // Select the requested days
    await formPage.selectDays(formData.days);

    // Select the country
    await formPage.selectCountry(formData.country);

    // Select the requested colors
    await formPage.selectColors(formData.colors);

    // Select the animal
    await formPage.selectAnimal(formData.animal);

    // Fill Date Picker 1
    await formPage.fillDatePicker1(formData.datePicker1);

    // Select a date in Date Picker 2
    await formPage.selectDatePicker2(formData.datePicker2Day);

    // Fill the date range
    await formPage.fillDateRange(formData.startDate, formData.endDate);

    // Submit the date range
    await formPage.submitDateRange();

    // Verify text field values
    await expect(formPage.nameInput).toHaveValue(formData.name);
    await expect(formPage.emailInput).toHaveValue(formData.email);
    await expect(formPage.phoneInput).toHaveValue(formData.phone);
    await expect(formPage.addressInput).toHaveValue(formData.address);

    // Verify selected gender and days
    await expect(formPage.maleRadio).toBeChecked();
    await expect(formPage.mondayCheckbox).toBeChecked();
    await expect(formPage.fridayCheckbox).toBeChecked();

    // Verify country, colors, and sorted list selections
    await expect(formPage.countrySelect).toHaveValue(formData.country);
    await expect(formPage.colorsSelect).toHaveValues(formData.colors);
    await expect(formPage.animalSelect).toHaveValue(formData.animal);

    // Verify date values and date range result
    await expect(formPage.datePicker1).toHaveValue(formData.datePicker1);
    await expect(formPage.datePicker2).toHaveValue(formData.datePicker2Value);
    await expect(formPage.startDateInput).toHaveValue(formData.startDate);
    await expect(formPage.endDateInput).toHaveValue(formData.endDate);
    await expect(formPage.dateRangeResult).toContainText(formData.dateRangeResult);
  });
});
