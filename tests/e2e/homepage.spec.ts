import { test, expect } from "@playwright/test";

test.describe("GeoSpatial AOI Tool", () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the homepage before each test
    await page.goto("/");
    // Wait for the map to be loaded
    await page.waitForSelector(".leaflet-container", { state: "visible" });
  });

  test("should load the application", async ({ page }) => {
    // Check that the map container is visible
    const mapContainer = page.locator(".leaflet-container");
    await expect(mapContainer).toBeVisible();

    // Log the page content for debugging
    console.log("Page content:", await page.content());

    // Check that the drawing controls are visible
    // First, find all buttons and log them
    const buttons = page.locator("button");
    const count = await buttons.count();
    console.log(`Found ${count} buttons on the page`);

    for (let i = 0; i < count; i++) {
      const button = buttons.nth(i);
      console.log(
        `Button ${i + 1}:`,
        (await button.getAttribute("aria-label")) ||
          (await button.textContent()) ||
          "No text or label"
      );
    }

    // Try to find the draw button by its tooltip text
    const drawButton = page.getByRole("button", {
      name: /create vector shape/i,
    });
    await expect(drawButton).toBeVisible({ timeout: 10000 });
  });

  test("should allow drawing on the map", async ({ page }) => {
    // Find the draw button by its tooltip text
    const drawButton = page.getByRole("button", {
      name: /create vector shape/i,
    });
    await drawButton.click();

    // Wait for drawing mode to be activated
    await page.waitForSelector("text=Drawing Mode", { state: "visible" });

    // Get the map container
    const map = page.locator(".leaflet-container");
    await expect(map).toBeVisible();

    // Get the map bounds for relative positioning
    const mapBounds = await map.boundingBox();
    if (!mapBounds) {
      throw new Error("Map container not found or not visible");
    }

    // Calculate points for a simple triangle
    const points = [
      { x: mapBounds.width * 0.4, y: mapBounds.height * 0.4 },
      { x: mapBounds.width * 0.6, y: mapBounds.height * 0.4 },
      { x: mapBounds.width * 0.5, y: mapBounds.height * 0.6 },
    ];

    // Draw the shape
    for (const point of points) {
      await map.click({ position: point });
      await page.waitForTimeout(500); // Small delay between clicks
    }

    // Double-click to complete the shape
    await map.dblclick({ position: points[0] });

    // Wait for the polygon to be created
    const polygon = page.locator("path.leaflet-interactive").first();
    await expect(polygon).toBeVisible({ timeout: 10000 });
  });
});
