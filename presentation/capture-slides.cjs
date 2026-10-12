const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });

  // Navigate to the presentation
  await page.goto('file:///home/aditya-munish/Projects/TheraTrac/presentation/presentation.html');
  await page.waitForTimeout(500);

  // Take screenshot of slide 1 (title)
  await page.screenshot({ path: 'slide-01-title.png' });

  // Navigate to slide 2 (The Problem)
  await page.evaluate(() => window.nextSlide());
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'slide-02-problem.png' });

  // Slide 3 (Our Solution)
  await page.evaluate(() => window.nextSlide());
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'slide-03-solution.png' });

  // Slide 4 (How It Works)
  await page.evaluate(() => window.nextSlide());
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'slide-04-howitworks.png' });

  // Slide 5 (App Features)
  await page.evaluate(() => window.nextSlide());
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'slide-05-features.png' });

  // Slide 6 (Tech Stack)
  await page.evaluate(() => window.nextSlide());
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'slide-06-tech.png' });

  // Slide 7 (Challenges)
  await page.evaluate(() => window.nextSlide());
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'slide-07-challenges.png' });

  // Slide 8 (Version 2.0)
  await page.evaluate(() => window.nextSlide());
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'slide-08-v2.png' });

  // Slide 9 (Thank You)
  await page.evaluate(() => window.nextSlide());
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'slide-09-thanks.png' });

  await browser.close();
  console.log('All 9 slides captured!');
})();
