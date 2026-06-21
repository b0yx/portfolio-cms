import { chromium } from 'playwright';
const browser = await chromium.launch({ headless: true });

// Desktop verification
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded', timeout: 10000 });
// Wait plenty of time for mock data to resolve and React to render
await page.waitForTimeout(3000);

const desktop = await page.evaluate(() => {
  const sections = Array.from(document.querySelectorAll('section[id]')).map(s => s.id);
  const headings = Array.from(document.querySelectorAll('h1, h2')).map(h => h.tagName + ': ' + h.innerText.trim());
  const nav = Array.from(document.querySelectorAll('nav button')).map(l => l.innerText.trim());
  const bodyText = document.body.innerText;
  return {
    sections,
    headings,
    nav,
    hasHero: bodyText.includes('View Projects'),
    hasSkills: bodyText.includes('Technologies & Tools'),
    hasExperience: bodyText.includes('Professional Journey'),
    hasProjects: bodyText.includes("Things I've Built"),
    hasCertifications: bodyText.includes('Professional Credentials'),
    hasContact: bodyText.includes("Let's Work Together"),
    hasAvailBadge: bodyText.includes('Available for opportunities'),
    navCount: Array.from(document.querySelectorAll('nav button')).length,
  };
});

console.log('=== DESKTOP VERIFICATION ===');
console.log('Sections:', JSON.stringify(desktop.sections));
console.log('Headings:', JSON.stringify(desktop.headings));
console.log('Nav items:', desktop.navCount);
const checks = {
  hero: desktop.hasHero,
  skills: desktop.hasSkills,
  experience: desktop.hasExperience,
  projects: desktop.hasProjects,
  certifications: desktop.hasCertifications,
  contact: desktop.hasContact,
  availBadge: desktop.hasAvailBadge,
  nav: desktop.navCount === 5,
};
console.log('Section checks:', JSON.stringify(checks));

const allPass = Object.values(checks).every(Boolean);
console.log('All sections render:', allPass);
await page.screenshot({ path: '/tmp/opencode/final-desktop.png', fullPage: true });
console.log('Screenshot: final-desktop.png');

// Mobile verification
await page.setViewportSize({ width: 375, height: 667 });
await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded', timeout: 10000 });
await page.waitForTimeout(3000);
const mobile = await page.evaluate(() => {
  const sections = Array.from(document.querySelectorAll('section[id]')).map(s => s.id);
  return { sections, w: window.innerWidth, text: document.body.innerText.substring(0, 200) };
});
console.log('\n=== MOBILE VERIFICATION ===');
console.log('Sections:', JSON.stringify(mobile.sections));
console.log('Width:', mobile.w);
await page.screenshot({ path: '/tmp/opencode/final-mobile.png', fullPage: true });
console.log('Screenshot: final-mobile.png');

// Admin verification
await page.goto('http://localhost:5173/admin/login', { waitUntil: 'domcontentloaded', timeout: 10000 });
await page.waitForTimeout(1000);
const admin = await page.evaluate(() => ({
  hasForm: !!document.querySelector('form'),
  text: document.body.innerText.substring(0, 80),
}));
console.log('\nAdmin login:', admin.hasForm ? 'PASS' : 'FAIL', '|', admin.text);

console.log('\n=== FINAL RESULT ===');
console.log(allPass && admin.hasForm ? 'ALL CHECKS PASSED' : 'SOME CHECKS FAILED');

await browser.close();
