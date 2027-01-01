import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";

const url = process.env.E2E_SUPABASE_URL;
const key = process.env.E2E_SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key || !["localhost", "127.0.0.1"].includes(new URL(url).hostname)) {
  throw new Error("E2E tests require E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY for a local Supabase stack.");
}

const admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const suffix = randomUUID();
const email = `manager-${suffix}@example.test`;
const designerEmail = `designer-${suffix}@example.test`;
const password = "Browser-test-password-1!";
const nextPassword = "Browser-test-password-2!";
const managerName = `Browser manager ${suffix}`;
const customer = `Browser customer ${suffix}`;
const userIds: string[] = [];

async function createMember(memberEmail: string, name: string, role: "manager" | "designer") {
  const { data, error } = await admin.auth.admin.createUser({
    email: memberEmail, password, email_confirm: true,
  });
  if (error) throw error;
  userIds.push(data.user.id);
  const result = await admin.from("profiles").insert({
    id: data.user.id, email: memberEmail, name, role, active: true,
  });
  if (result.error) throw result.error;
}

test.describe.serial("production workflows", () => {
  test.beforeAll(async () => {
    await createMember(email, managerName, "manager");
    await createMember(designerEmail, `Browser designer ${suffix}`, "designer");
  });

  test.afterAll(async () => {
    const errors: Error[] = [];
    const jobs = await admin.from("jobs").delete().eq("customer", customer);
    if (jobs.error) errors.push(jobs.error);
    const activity = await admin.from("activity").delete().eq("name", managerName);
    if (activity.error) errors.push(activity.error);
    for (const id of userIds) {
      const { error } = await admin.auth.admin.deleteUser(id);
      if (error) errors.push(error);
    }
    if (errors.length) throw new AggregateError(errors, "Could not remove browser test data.");
  });

  test("manager signs in and creates an order with an accessible dialog", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page.getByRole("button", { name: "New order" })).toBeVisible();
    await page.getByRole("button", { name: "New order" }).click();
    const dialog = page.getByRole("dialog", { name: "Create an order" });
    await expect(dialog.getByLabel("Customer or business")).toBeFocused();
    await dialog.getByLabel("Customer or business").press("Shift+Tab");
    await expect(dialog.getByRole("button", { name: "Close order form" })).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(dialog.getByRole("button", { name: "Create order" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "New order" })).toBeFocused();
    await page.getByRole("button", { name: "New order" }).click();
    await dialog.getByLabel("Customer or business").fill(customer);
    await dialog.getByLabel("Email").fill("customer@example.test");
    await dialog.getByLabel("Phone number").fill("5550100100");
    await dialog.getByLabel("Material").fill("Matte");
    await dialog.getByLabel("Width", { exact: true }).fill("5");
    await dialog.getByLabel("Height", { exact: true }).fill("7");
    await dialog.getByLabel("Quantity").fill("100");
    await dialog.getByLabel("Price per unit").fill("0.25");
    await dialog.getByLabel("Due date").fill("2030-01-05");
    await dialog.getByLabel("Assign designer").selectOption({ label: `Browser designer ${suffix}` });
    await dialog.getByRole("button", { name: "Create order" }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByText(customer)).toBeVisible();
  });

  test("recovery link updates the password", async ({ page }) => {
    const { data, error } = await admin.auth.admin.generateLink({
      type: "recovery",
      email,
      options: { redirectTo: `http://127.0.0.1:${process.env.E2E_APP_PORT ?? "3100"}/update-password` },
    });
    if (error) throw error;
    await page.goto(data.properties.action_link);
    await expect(page.getByRole("heading", { name: "Choose a new password" })).toBeVisible();
    await page.getByLabel("Password", { exact: true }).fill(nextPassword);
    await page.getByLabel("Confirm password").fill(nextPassword);
    await page.getByRole("button", { name: "Update password" }).click();
    await expect(page.getByRole("heading", { name: "Password updated" })).toBeVisible();
    await page.getByRole("link", { name: "Open workspace" }).click();
    await page.getByRole("button", { name: "Sign out" }).click();
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password", { exact: true }).fill(nextPassword);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page.getByRole("button", { name: "New order" })).toBeVisible();
  });
});
