import { test, expect } from '@playwright/test';

test.describe('GeoSpatial AOI Application', () => {
  test('should load the dashboard and map', async ({ page }) => {
    // Navigate to the application
    await page.goto('/');

    // Check title
    await expect(page).toHaveTitle(/GeoSpatial AOI Tool/);

    // Check if Sidebar is present
    const sidebarHeading = page.getByRole('heading', { name: 'Define Area of Interest' });
    await expect(sidebarHeading).toBeVisible();

    // Check if Map container is present (Leaflet usually adds a leaflet-container class)
    const mapContainer = page.locator('.leaflet-container');
    await expect(mapContainer).toBeVisible();
  });

  test('should allow searching for an area', async ({ page }) => {
    await page.goto('/');
    
    // Type in search box
    const searchInput = page.getByPlaceholder('Search for a city, town...');
    await searchInput.fill('Cologne');
    
    // Verify input value
    await expect(searchInput).toHaveValue('Cologne');
  });

  test('should toggle drawing mode', async ({ page }) => {
    await page.goto('/');
    
    // Click draw button
    const drawButton = page.getByRole('button', { name: 'Draw area on map' });
    await drawButton.click();
    
    // Verify text changes
    await expect(drawButton).toHaveText(/Finish Drawing/);
    
    // Verify status badge appears
    await expect(page.getByText('Drawing Mode Active')).toBeVisible();
  });
});
