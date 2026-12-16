import { test } from "@playwright/test";
import { DataProvider } from "../../utils/DataReader";
test("read data of excel file", async ({ }) => {
    // "C:\Users\91933\OneDrive\Desktop\Folders\DataUtil\DataTest.xlsx"

    DataProvider.readExcel("/Desktop/Folders/DataUtil/DataTest.xlsx");

});