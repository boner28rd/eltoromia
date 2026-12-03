# Eltoromia SEO Site Checkup

## Audit details

- **Source:** SEO Site Checkup report supplied on 1 December 2026
- **Audited URL:** `https://eltoromia.boner28.workers.dev/`
- **Confirmed canonical production URL:** `https://eltoromia.co.uk/`
- **Overall score:** 75%
- **Scope:** The report audits one deployed page. Its findings should be rechecked against the confirmed public domain and the current deployment before closure.

## Findings that need attention

| Priority | Check | Result in report | Finding |
| --- | --- | --- | --- |
| High | `robots.txt` | Failed | No `robots.txt` was found. |
| High | XML sitemap | Failed | No sitemap was found. |
| High | Custom 404 | Failed | A URL for a page that does not exist returned HTTP 200 rather than 404. |
| Medium | Structured data | Failed | No Schema.org structured data was detected. |
| Medium | Image dimensions | Failed | Some delivered images were larger than their displayed dimensions. |
| Medium | Image aspect ratio | Failed | Some images were displayed at dimensions that distort their natural proportions. |
| Medium | Image caching | Failed | The checker reported that most images lacked browser caching. |
| Medium | JavaScript caching | Failed | The checker reported that most JavaScript files lacked browser caching. |
| Medium | CSS caching | Failed | The checker reported that most CSS files lacked browser caching. |
| Medium | Render-blocking resources | Failed | The checker found CSS or JavaScript resources delaying the initial render. |
| Medium | HSTS | Failed | The response did not include the `Strict-Transport-Security` header. |
| Medium | Image alternative text | Warning | One or more images had missing or empty `alt` attributes. |
| Medium | Meta description | Warning | The description was 181 characters; the checker recommends 70–160 characters. |
| Low | Social metadata | Warning | `og:url` was missing. |
| Low | Favicon | Failed | The checker did not detect a favicon. |
| Review | Google Analytics | Failed | Analytics was not detected; decide whether traffic measurement is required before adding a tracker. |
| Review | Plain-text email | Failed | The page source exposed an email address; assess spam risk and whether this is an intentional contact method. |
| Not applicable unless advertising is sold | `ads.txt` | Warning | No `ads.txt` was found; the checker says this file is unnecessary for a site that does not sell ad inventory. |

## Other checks and interpretation

- The page title, keyword usage, headings, mobile viewport, responsive CSS, HTTPS, mixed-content, HTTP/2, JavaScript execution, console, compression, and the reported Core Web Vitals passed.
- Measured values in this report: TTFB 0.299 s, FCP 1.220 s, LCP 1.37 s, CLS 0.0007, and page load 0.74 s. The test was run from Northern Virginia, so treat these as one lab sample rather than a UK performance guarantee.
- The report says the canonical-tag test passed, while also saying it found no canonical link. Review the canonical URL strategy on the real public domain instead of treating that status as proof that canonical tags are configured.
- The analytics and plain-text email findings are included for completeness, but neither is drafted as an SEO implementation issue. The `ads.txt` finding is conditional on whether advertising inventory is sold.

## Recommended GitHub structure

The tracking issue and child issues have been created in GitHub. The canonical production host was later confirmed as `https://eltoromia.co.uk/`.

### Epic draft: Close validated technical SEO and delivery gaps

**Goal**

Address confirmed crawlability, indexing, metadata, image, and delivery issues found in the 1 December 2026 SEO Site Checkup, then rerun checks on the intended public domain.

**Definition of done**

- The intended public domain is confirmed and all sitemap/canonical references use it.
- High-priority crawl and response issues are resolved.
- Each applicable audit finding is rechecked on the live deployment; tool-only warnings are verified before work is accepted.
- No analytics or advertising-related service is added without an explicit product/privacy decision.

**Child issue drafts**

1. Add and verify `robots.txt` and XML sitemap
2. Return a proper 404 for unknown routes
3. Add appropriate local-business structured data
4. Correct page metadata and Open Graph URL
5. Add meaningful alternative text to content images
6. Serve appropriately sized images without distortion
7. Set suitable browser caching for static assets
8. Reduce render-blocking CSS and JavaScript
9. Add and verify the HSTS response header
10. Add a favicon and platform icon references

---

### Issue draft 1: Add and verify `robots.txt` and XML sitemap

**Priority:** High  
**Suggested labels:** `seo`, `technical`

**Background**

The SEO Site Checkup report for the deployed site did not find a `robots.txt` file or an XML sitemap. Confirm the canonical public hostname before publishing either file; the audit was run against the `workers.dev` hostname.

**Acceptance criteria**

- A valid `/robots.txt` is served from the intended public domain and does not block public pages or required assets.
- A valid XML sitemap lists the site's canonical, indexable pages only.
- Sitemap URLs use the confirmed public HTTPS hostname, not a preview or `workers.dev` hostname.
- The sitemap is referenced from `robots.txt`.
- Both files return successful HTTP responses and parse as their expected formats.

### Issue draft 2: Return a proper 404 for unknown routes

**Priority:** High  
**Suggested labels:** `seo`, `routing`

**Background**

The report says an unknown URL returns HTTP 200. The project has a not-found page, so verify the deployed worker's route fallback and response status; rendering a 404-looking page with a 200 response still creates a soft 404.

**Acceptance criteria**

- A valid route continues to return its expected successful status.
- A clearly nonexistent route renders the site's not-found page and returns HTTP 404.
- The not-found route is not listed in the sitemap.
- Verify behavior on the deployed public domain, not only in the development server.

### Issue draft 3: Add appropriate local-business structured data

**Priority:** Medium  
**Suggested labels:** `seo`, `structured-data`

**Background**

The audit did not detect Schema.org structured data. Add only factual business information already approved for public display. Choose the most specific suitable type for the landscaping business and avoid inventing ratings, prices, or service areas.

**Acceptance criteria**

- Valid JSON-LD is present on the appropriate page and uses a suitable Schema.org business type.
- Name, canonical URL, contact details, logo, and address/service-area fields match approved site content.
- No fabricated review or rating markup is added.
- The structured data is valid and does not create duplicate or conflicting entities.

### Issue draft 4: Correct page metadata and Open Graph URL

**Priority:** Medium  
**Suggested labels:** `seo`, `metadata`

**Background**

The report measured the meta description at 181 characters and did not find `og:url`. It found a page title. Review metadata on the intended public URL and retain accurate, natural wording rather than trimming purely to satisfy a character counter.

**Acceptance criteria**

- The page has a concise, accurate meta description with its most useful information first; target the report's 70–160 character guidance where practical.
- Open Graph tags include an absolute `og:url` using the confirmed canonical public URL.
- Canonical metadata is consistent with the chosen public hostname and route strategy.
- Social preview metadata uses relevant title, description, and image values.

### Issue draft 5: Add meaningful alternative text to content images

**Priority:** Medium  
**Suggested labels:** `accessibility`, `seo`, `content`

**Background**

The report found images with missing or empty `alt` attributes. Provide concise descriptions for informative project and service images. Keep empty alt text for images that are purely decorative.

**Acceptance criteria**

- Informative images have concise text describing the image's relevant content or purpose.
- Decorative images use `alt=""` and are not given repetitive keyword text.
- Image alternatives are supplied consistently across shared components and data-driven galleries.
- The rendered pages contain no unintended missing `alt` attributes.

### Issue draft 6: Serve appropriately sized images without distortion

**Priority:** Medium  
**Suggested labels:** `performance`, `seo`, `images`

**Background**

The audit reported oversized images and images displayed with a different aspect ratio from their source. The project contains image variants; verify actual rendered dimensions and component usage before generating or replacing assets.

**Acceptance criteria**

- Images are served at dimensions appropriate to their rendered size, with responsive variants where useful.
- Image elements reserve their layout space using intrinsic dimensions or an equivalent aspect-ratio rule.
- CSS does not unintentionally stretch or squash images; intentional crops use an explicit crop treatment.
- Large images below the fold are lazy-loaded where appropriate, while the main above-the-fold image is not delayed.
- Recheck image transfer sizes and visual presentation at mobile and desktop widths.

### Issue draft 7: Set suitable browser caching for static assets

**Priority:** Medium  
**Suggested labels:** `performance`, `hosting`

**Background**

The report says most image, JavaScript, and CSS files lack browser caching. Verify actual response headers on the deployed host before changing them. Hashed build assets can use long-lived immutable caching; HTML and unversioned files need revalidation or shorter lifetimes.

**Acceptance criteria**

- Deployed image and fingerprinted build assets return appropriate `Cache-Control` headers.
- HTML and mutable/unfingerprinted files do not receive a long immutable lifetime.
- A new deployment can serve updated assets without users being stuck on stale files.
- Cache headers are verified from the deployed public domain.

### Issue draft 8: Reduce render-blocking CSS and JavaScript

**Priority:** Medium  
**Suggested labels:** `performance`, `frontend`

**Background**

The audit detected render-blocking resources, although its measured load time and Core Web Vitals passed. Profile the current production page first and address only resources that measurably delay useful content.

**Acceptance criteria**

- Identify the specific blocking resources in a current production performance trace.
- Defer or split non-critical JavaScript and load non-critical styles without delaying initial content.
- Preserve correct styling and behavior on mobile and desktop.
- Compare the relevant performance metrics before and after the change; do not regress the current passing Core Web Vitals.

### Issue draft 9: Add and verify the HSTS response header

**Priority:** Low  
**Suggested labels:** `security`, `hosting`

**Background**

The report did not find the `Strict-Transport-Security` header. This is primarily a transport-security improvement, not a direct SEO fix. Configure it only after confirming HTTPS is stable for the production domain and any included subdomains.

**Acceptance criteria**

- The production HTTPS response includes an intentional HSTS policy with an appropriate `max-age`.
- `includeSubDomains` is used only if every affected subdomain is HTTPS-ready.
- `preload` is omitted unless the domain is deliberately being submitted to the HSTS preload list.
- The header is verified on the deployed public domain.

### Issue draft 10: Add a favicon and platform icon references

**Priority:** Low  
**Suggested labels:** `seo`, `branding`

**Background**

The report did not detect a favicon. Use the approved Eltoromia brand mark and ensure icon files are served from the deployed site.

**Acceptance criteria**

- Appropriate favicon files are present and referenced from the document head.
- Icon sizes and formats cover current browser expectations, including a scalable SVG or equivalent.
- Icon URLs return successfully on the deployed public domain.

## Not drafted as implementation issues

- **Google Analytics not detected:** decide whether analytics are wanted; add a separate product/privacy task only if there is an explicit measurement requirement.
- **Plain-text email address:** confirm the public contact approach and spam impact before changing a deliberate contact method.
- **`ads.txt` warning:** no action when the site does not sell advertising inventory.
- **Canonical-tag status:** inspect the live page and choose the canonical hostname before deciding whether a change is needed.
