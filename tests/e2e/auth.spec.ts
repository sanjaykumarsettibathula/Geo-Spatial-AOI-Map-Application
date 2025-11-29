import { test, expect } from "@playwright/test";

test.describe("Map Drawing Functionality", () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the homepage before each test
    await page.goto("/");
    // Wait for the map to be loaded
    await page.waitForSelector(".leaflet-container", { state: "visible" });
  });

  test("should allow erasing shapes from the map", async ({ page }) => {
    // First, draw a shape
    const drawButton = page.getByRole("button", {
      name: /create vector shape/i,
    });
    await drawButton.click();

    // Wait for drawing mode to be activated
    await page.waitForSelector("text=Drawing Mode", { state: "visible" });

    // Get the map container
    const map = page.locator(".leaflet-container");
    const mapBounds = await map.boundingBox();

    if (!mapBounds) {
      throw new Error("Map container not found or not visible");
    }

    // Draw a simple triangle
    const points = [
      { x: mapBounds.width * 0.4, y: mapBounds.height * 0.4 },
      { x: mapBounds.width * 0.6, y: mapBounds.height * 0.4 },
      { x: mapBounds.width * 0.5, y: mapBounds.height * 0.6 },
    ];

    // Draw the shape
    for (const point of points) {
      await map.click({ position: point });
      await page.waitForTimeout(500);
    }

    // Double-click to complete the shape
    await map.dblclick({ position: points[0] });

    // Wait for the polygon to be created
    const polygon = page.locator("path.leaflet-interactive").first();
    await expect(polygon).toBeVisible({ timeout: 10000 });

    // Click the erase button (the one with the pentagon icon)
    const eraseButton = page.getByRole("button", { name: /erase shape/i });
    await eraseButton.click();

    // Wait for erase mode to be activated
    await page.waitForSelector("text=Erase Mode", { state: "visible" });

    // Click on the shape to delete it
    await polygon.click();

    // Verify the shape was removed
    await expect(polygon).not.toBeVisible({ timeout: 5000 });
  });

  test("should display drawing mode when enabled", async ({ page }) => {
    // Find and click the draw button
    const drawButton = page.getByRole("button", {
      name: /create vector shape/i,
    });
    await drawButton.click();

    // Check if drawing mode is activated by looking for the drawing mode indicator
    await expect(
      page.getByText("Drawing Mode: Click to add points", { exact: false })
    ).toBeVisible({ timeout: 10000 });
  });
});
