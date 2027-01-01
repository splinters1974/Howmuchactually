import { page } from '../lib/layout.mjs';

// Operator details, shown on About, Terms, Privacy and Accessibility (required by the E-Commerce Regulations 2002).
// Run by an individual trading as How Much Actually?. If a company takes over, add its name, number and registered office here.
const EMAIL = 'enquiries@howmuchactually.com';
export const OPERATOR = {
  name: 'Paul Johnston, trading as How Much Actually?',
  person: 'Paul Johnston',
  address: '21 Alresford Road, Winchester SO23 0HG',
  email: `<a href="mailto:${EMAIL}">${EMAIL}</a>`,
  host: 'Netlify, Inc.',
  updated: '1 January 2027'
};
const O = OPERATOR;
const wrap = (h1, body) => `<div class="wrap prose legal" style="padding-bottom:48px"><h1 class="calc-h1">${h1}</h1>${body}<p class="hint">Last updated ${O.updated}.</p></div>`;

export const about = page({
  path: 'uk/about/', title: 'About us | How Much Actually?', description: 'Who runs How Much Actually?, how we stay independent, and how to contact us or report a mistake.',
  crumbs: [['Home', 'uk/'], ['About us', 'uk/about/']],
  body: () => wrap('About us', `
  <p class="hero-lede">We built this site because working out what things actually cost shouldn't need a spreadsheet. If you've ever wondered whether the tumble dryer is worth it, or what January's price rise has done to your bill, this is for you.</p>
  <h2>Whose side we're on</h2>
  <p>Yours. We don't sell energy, appliances, heat pumps or solar panels, and nobody pays us when you switch supplier or buy something. If that ever changes, for example if we carry adverts or links that earn us money, we'll label them clearly on every page where they appear, and they won't change how we work anything out.</p>
  <h2>How we work</h2>
  <p>Every calculator shows how it gets its answer and where its figures come from. When we've had to make a guess, we say so, and you can change it. Every page also tells you when we last checked the prices. If you'd like the detail, it's all on our <a href="../how-we-calculate/">how we work it out</a> page.</p>
  <p>We cover seven topics: <a href="../home-energy/">home energy</a>, <a href="../money/">household bills</a>, <a href="../money/pay-and-tax/">pay and tax</a>, <a href="../money/family-and-childcare/">family and childcare</a>, <a href="../money/savings-and-pensions/">savings and pensions</a>, <a href="../money/buying-and-moving-home/">buying and moving home</a>, and <a href="../car/">cars and travel</a>. Everything's for people in the UK, and we say when something only applies in one nation.</p>
  <h2>What we aren't</h2>
  <p>We're not financial advisers, and we don't pretend to be. Our calculators give you a clear estimate to think with. For a big decision about a pension, a mortgage or debt, we point you to free, impartial help such as MoneyHelper or Citizens Advice.</p>
  <h2 id="contact">Spotted a mistake?</h2>
  <p>Please tell us. We'll look into it, put it right if we've got it wrong, and note the change on the page. You can email us at ${O.email}.</p>
  <h2>Who runs this site</h2>
  <dl><dt>Run by</dt><dd>${O.name}</dd><dt>Postal address</dt><dd>${O.address}</dd><dt>Email</dt><dd>${O.email}</dd></dl>`)
});

export const terms = page({
  path: 'uk/terms/', title: 'Terms of use | How Much Actually?', description: 'The terms that apply when you use How Much Actually? calculators and guides.',
  crumbs: [['Home', 'uk/'], ['Terms of use', 'uk/terms/']],
  body: () => wrap('Terms of use', `
  <p>These terms apply when you use howmuchactually.com. By using the site you accept them. If you don't, please don't use the site.</p>
  <h2>1. Who we are</h2>
  <p>The site is run by ${O.name}, of ${O.address}. Contact us at ${O.email}.</p>
  <h2>2. What the site is for</h2>
  <p>Our calculators and guides give general estimates to help you understand everyday costs. They are not financial, legal, tax, engineering or safety advice, and they don't take account of your full circumstances.</p>
  <p>Before you make a decision that matters, such as switching or fixing a tariff, or buying a heat pump, solar panels or an appliance, check the figures with your supplier, a qualified installer or an independent adviser. For safe use of any appliance, follow the manufacturer's instructions.</p>
  <h2>3. Accuracy</h2>
  <p>We work hard to get things right. We use named sources, show our formulas, label estimates and date-stamp our rates. But prices change, regional and personal circumstances differ, and the results depend on the figures you enter. We can't promise that any result will match your actual bills or savings.</p>
  <h2>4. Our liability to you</h2>
  <p>The site is free and is provided as it is. We are not responsible for any loss you suffer because you relied on a result or guide on this site, including loss of savings, profit or money spent on a purchase.</p>
  <p>Nothing in these terms limits or excludes our liability for death or personal injury caused by our negligence, for fraud or fraudulent misrepresentation, or for anything else that the law doesn't allow us to limit or exclude. Your rights as a consumer are not affected.</p>
  <h2>5. Links to other sites</h2>
  <p>We link to sources such as Ofgem and to other organisations. We don't control those sites and aren't responsible for their content. A link is not an endorsement, and our use of others' figures doesn't mean they endorse us.</p>
  <h2>6. Our content</h2>
  <p>The site's design, text and calculators belong to us. You may use them for your own personal, non-commercial purposes and share links to them. Please don't copy substantial parts of the site, or our calculators, for commercial use without our permission. Ofgem price cap data is Crown copyright and used under the Open Government Licence v3.0.</p>
  <h2>7. Using the site properly</h2>
  <p>Don't misuse the site, for example by trying to break into it, overload it or scrape it at scale.</p>
  <h2>8. Changes</h2>
  <p>We may update these terms. The date at the bottom shows when they last changed. We may also change, suspend or withdraw any part of the site.</p>
  <h2>9. Law</h2>
  <p>These terms are governed by the law of England and Wales. If you live in Scotland or Northern Ireland, you can also bring proceedings in your local courts.</p>`)
});

export const privacy = page({
  path: 'uk/privacy/', title: 'Privacy and cookies | How Much Actually?', description: 'What information How Much Actually? collects, what we store on your device, and your rights.',
  crumbs: [['Home', 'uk/'], ['Privacy and cookies', 'uk/privacy/']],
  body: () => wrap('Privacy and cookies', `
  <p class="hero-lede">The short version: you don't need an account, and the numbers you type into our calculators stay on your phone or computer. We only have your email address if you sign up for bill alerts or write to us.</p>
  <h2>Who is responsible for your data</h2>
  <p>The data controller is ${O.person}, trading as How Much Actually?, ${O.address}. Contact: ${O.email}.</p>
  <h2>What we collect</h2>
  <ul>
    <li><strong>What you type into calculators.</strong> The calculations run in your browser. We don't receive or store the figures you enter.</li>
    <li><strong>Server logs.</strong> Like any website, our hosting provider automatically records technical details such as your IP address, browser type and the pages requested. These are used to keep the site running and secure, are kept for a limited time, and aren't used to identify you. Our legal basis is our legitimate interest in running a secure website.</li>
    <li id="alerts"><strong>If you sign up for bill alerts.</strong> We collect your email address, the date, which page you signed up on and the wording you agreed to. We use them only to email you about changes to UK household bills. Our legal basis is your consent, and you can withdraw it at any time by unsubscribing or emailing us. We keep your address until you do. Our hosting provider stores the sign-ups for us and checks them for spam. We don't sell your address or share it with anyone for their own marketing.</li>
    <li><strong>If you email us.</strong> We use your email and message to reply, and keep them only as long as needed to deal with your query.</li>
  </ul>
  <p>We don't sell personal information and we don't use advertising tracking.</p>
  <h2 id="analytics">Analytics</h2>
  <p>We use Google Analytics to count visits and see which pages and calculators people use, so we know what to improve. We use it only for these statistics. Advertising features are switched off, and we don't use it to build a profile of you or to show you ads.</p>
  <p>Google Analytics sets cookies (named <code>_ga</code> and <code>_ga_</code> followed by a code) that recognise a returning browser, kept for up to 2 years. It records things like the pages you view, roughly where you are (from your IP address, which Google doesn't store), your device and browser, and how you arrived. It doesn't see the figures you type into a calculator. Google processes this data for us, and some of it may be handled outside the UK under appropriate safeguards.</p>
  <p>UK law allows cookies used only for statistics like this without asking first, as long as we explain them and make it easy to say no. To turn analytics off on this device, press the button. We'll then send nothing to Google from this browser.</p>
  <p><button type="button" class="btn btn-ghost" data-analytics-toggle hidden>Turn off analytics</button> <span class="hint" data-analytics-state></span></p>
  <p class="hint">Blocking or clearing cookies in your browser, or using Google's <a href="https://tools.google.com/dlpage/gaoptout" rel="noopener">opt-out add-on</a>, also works.</p>
  <h2 id="cookies">Cookies and storage on your device</h2><span id="storage"></span>
  <p>Apart from the analytics cookies above, we don't set any cookies. A few features use your browser's local storage instead:</p>
  <table class="period-table" style="max-width:640px"><thead><tr><th>Name</th><th>What it does</th><th>How long</th></tr></thead><tbody>
    <tr><td><code>hma-finder</code></td><td>Remembers your answers to "Find my savings" on the Home &amp; energy page, so your top picks are there next time.</td><td>Until you clear it</td></tr>
    <tr><td><code>hma-start</code></td><td>Remembers your answers to "Not sure where to start?" on the home page.</td><td>Until you clear it</td></tr>
    <tr><td><code>hma-finder-off</code></td><td>Remembers that you asked us not to save your answers.</td><td>Until you clear it</td></tr>
    <tr><td><code>hma-area</code></td><td>Remembers where you live and how you pay, if you change them in a calculator, so every calculator uses your prices.</td><td>Until you clear it</td></tr>
    <tr><td><code>hma-home</code></td><td>Your "My home" details (area, tariff, rates, yearly use, type and size of home, number of people, fix end date), so calculators start with your figures. Saved only when you press Save.</td><td>Until you press "Forget my details" or clear it</td></tr>
    <tr><td><code>hma-analytics-off</code></td><td>Remembers that you turned analytics off.</td><td>Until you turn it back on or clear it</td></tr>
    <tr><td><code>hma-subs</code></td><td>Your subscription list, if you tick "Remember my list on this device".</td><td>Until you untick it or clear it</td></tr>
  </tbody></table>
  <p>These only store what you've asked the site to remember, so we don't ask for consent first. None of it is sent to us. You can remove it at any time: untick "Remember my answers on this device" under the finder, set the area back to "Not sure" and Direct Debit, press "Forget my details" on My home, untick "Remember my list" on the subscription calculator, or clear your browser's site data.</p>
  <h2>Share links, PDFs and reminders</h2>
  <ul>
    <li><strong>Share or save link.</strong> Puts the figures you entered into the part of the web address after the # sign. Browsers don't send that part to websites, so we never receive it. Anyone you send the link to can see those figures, so think before you share a link containing personal details, such as subscription names.</li>
    <li><strong>Download PDF.</strong> Your report is built inside your browser and saved straight to your device. Nothing is uploaded.</li>
    <li><strong>Calendar reminders.</strong> These are calendar files made in your browser. We don't collect your email for these or send you anything.</li>
  </ul>
  <h2>Who we share data with</h2>
  <p>Our hosting provider, ${O.host}, which processes server logs and bill alert sign-ups for us under contract, and Google, which provides our analytics. Where this involves transfer outside the UK, it's covered by appropriate safeguards.</p>
  <h2>Your rights</h2>
  <p>You have rights over your personal data, including to access it, correct it, ask us to delete it and object to how we use it. Email us to use them. If you're unhappy with how we've handled your data, you can complain to the Information Commissioner's Office at <a href="https://ico.org.uk/make-a-complaint/" rel="noopener">ico.org.uk</a>.</p>`)
});

export const accessibility = page({
  path: 'uk/accessibility/', title: 'Accessibility | How Much Actually?', description: 'How we make How Much Actually? usable for everyone, and how to tell us about problems.',
  crumbs: [['Home', 'uk/'], ['Accessibility', 'uk/accessibility/']],
  body: () => wrap('Accessibility', `
  <p>We want everyone to be able to use this site. We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.2 at level AA.</p>
  <h2>What we've built in</h2>
  <ul><li>Calculators are built from standard form controls that work with a keyboard, with a visible focus outline.</li><li>We check every page with an automated accessibility tool (axe) against WCAG 2.1 AA and fix what it finds.</li><li>Results areas are marked so screen readers announce changes.</li><li>Colours were chosen with contrast in mind, and results are always given in words and numbers, not colour alone.</li><li>Layouts adapt to small screens.</li><li>Animation is reduced if your device asks for it.</li></ul>
  <h2>Known limitations</h2>
  <p>Automated tools only catch some problems, and we haven't yet had an independent audit or testing with people who use assistive technology, so there may be problems we don't know about. Some bar charts are visual summaries of numbers that are also shown in text or tables.</p>
  <h2>Tell us about a problem</h2>
  <p>If something doesn't work for you, email ${O.email} and say which page and what happened. We'll aim to reply within five working days.</p>`)
});

// Shown after someone signs up for bill alerts. Kept out of search engines and the sitemap.
export const thanks = page({
  path: 'uk/thanks/', title: "You're on the list | How Much Actually?", description: 'Thanks for signing up for bill alerts from How Much Actually?.',
  body: (L) => `<div class="wrap prose" style="padding-bottom:48px"><h1 class="calc-h1">You're on the list</h1>
  <p class="hero-lede">Thanks. We'll email you when something's about to change on your bills, and leave you alone the rest of the time.</p>
  <p>If you change your mind, every email will have an unsubscribe link, or you can email us at ${O.email}.</p>
  <p><a class="btn btn-primary" href="${L('uk/home-energy/energy-bill-increase/')}">See what January did to your energy bill</a></p></div>`
});

export const money = page({
  path: 'uk/how-we-make-money/', title: 'How we make money | How Much Actually?', description: "How How Much Actually? is paid for, and the rules we'll follow if we ever carry adverts or links that earn us money.",
  crumbs: [['Home', 'uk/'], ['How we make money', 'uk/how-we-make-money/']],
  body: () => wrap('How we make money', `
  <p class="hero-lede">Right now, we don't. There are no adverts on this site, no links that pay us commission, and nobody pays us to show their products or to send you their way.</p>
  <h2>If that changes</h2>
  <p>Running a site costs money, so one day we may carry adverts or links that earn us a commission. If we do, these are the rules we'll stick to:</p>
  <ul>
    <li>Your calculator result always comes first, and it's worked out the same way whether or not anyone pays us. A commission will never change your answer.</li>
    <li>Any link that could earn us money will be labelled "Ad", right next to it, with a short note saying we may earn a commission if you buy or ask for a quote through it.</li>
    <li>Getting quotes will always be optional, and only offered after you've seen your result. We'll say who the company is and what happens to your details before you send anything.</li>
    <li>We'll never ask you to sign up or give an email address to see a result.</li>
    <li>We'll update this page, and our privacy page, before anything goes live.</li>
  </ul>
  <p>If you ever think we've fallen short of this, please <a href="../about/#contact">tell us</a>.</p>`)
});
