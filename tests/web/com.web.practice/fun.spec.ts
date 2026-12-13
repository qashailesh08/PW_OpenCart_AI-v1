import { test } from "@playwright/test";
import logindata from "../../../testdata/fun.json";
test("Fun Demo @family", async ({ }) => {
    console.log(logindata.profile.firstname);
    console.log(logindata.profile.lastname);
    console.log(logindata.profile.company);
    console.log(logindata.profile.job);
    console.log(logindata.profile.location);
    console.log(logindata.profile.status);
    console.log(logindata.family.Father);
    console.log(logindata.family.mother);
    console.log(logindata.family.brother);
    console.log(logindata.family["sister-in-low"]);
    console.log(logindata.family.sons)
})